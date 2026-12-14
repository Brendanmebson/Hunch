import 'server-only';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { CacheStore } from '@hunch/football-api';
import {
  BALLON_DOR_CONTENDERS,
  HUNCH_DB_SCHEMA,
  PAST_BALLON_DOR,
  PAST_HONOURS,
  SEASON_AWARDS,
  SEASON_CONTENDERS,
} from '@hunch/supabase';
import { createClient } from '@supabase/supabase-js';
import { createFileCacheStore, createSupabaseCacheStore } from '@/lib/football/cache-stores';
import { CLUB_API_IDS } from './club-ids';
import type { SquadPlayer } from './match-player';
import { createPhotoService, type Contender, type PhotoRecord, type PhotoStore } from './photo-service';

const API_URL = 'https://v3.football.api-sports.io';
const PHOTO_URL = 'https://media.api-sports.io/football/players';
/** The free plan allows 10 calls a minute. */
const CALL_GAP_MS = 6_500;
/** Rather than hold a picture open for minutes, give up and let the next visit fetch it. */
const LONGEST_WAIT_MS = 20_000;
const SQUAD_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 10_000;

const everyContender = [
  ...Object.values(SEASON_CONTENDERS).flatMap((league) => SEASON_AWARDS.flatMap((award) => league[award])),
  ...BALLON_DOR_CONTENDERS,
  ...Object.values(PAST_HONOURS).flatMap((league) => SEASON_AWARDS.flatMap((award) => league[award])),
  PAST_BALLON_DOR,
];
const contenders = new Map(everyContender.map((player) => [`${player.name}|${player.club}`, player]));

/** Only players the app lists can be asked for, so nobody can spend the API quota on anyone else. */
export const findContender = (name: string, club: string): Contender | undefined =>
  contenders.get(`${name}|${club}`);

const directory = () => path.join(process.cwd(), '.football-cache');

const supabaseServerKeys = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return url && serviceRoleKey ? { url, serviceRoleKey } : null;
};

type PhotoRow = {
  key: string;
  name: string;
  club: string;
  provider_player_id: number | null;
  content_type: string | null;
  image: string | null;
  fetched_at: string;
};

/** The player_photos table. */
const createSupabasePhotoStore = (url: string, serviceRoleKey: string): PhotoStore => {
  const supabase = createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
    db: { schema: HUNCH_DB_SCHEMA },
  });
  return {
    read: async (key) => {
      const { data, error } = await supabase
        .from('player_photos')
        .select('key, name, club, provider_player_id, content_type, image, fetched_at')
        .eq('key', key)
        .maybeSingle<PhotoRow>();
      if (error) throw error;
      if (!data) return null;
      return {
        key: data.key,
        name: data.name,
        club: data.club,
        providerPlayerId: data.provider_player_id,
        contentType: data.content_type,
        image: data.image,
        fetchedAt: Date.parse(data.fetched_at),
      };
    },
    write: async (record) => {
      const { error } = await supabase.from('player_photos').upsert({
        key: record.key,
        name: record.name,
        club: record.club,
        provider_player_id: record.providerPlayerId,
        content_type: record.contentType,
        image: record.image,
        fetched_at: new Date(record.fetchedAt).toISOString(),
      });
      if (error) throw error;
    },
  };
};

const isPhotoRecord = (value: unknown): value is PhotoRecord =>
  typeof value === 'object' && value !== null && 'key' in value && 'fetchedAt' in value;

/** One file per player, for development without a database. */
const createFilePhotoStore = (folder: string): PhotoStore => {
  const fileOf = (key: string) => path.join(folder, `${encodeURIComponent(key)}.json`);
  return {
    read: async (key) => {
      const text = await readFile(fileOf(key), 'utf8').catch(() => null);
      if (text === null) return null;
      const parsed: unknown = JSON.parse(text);
      return isPhotoRecord(parsed) ? parsed : null;
    },
    write: async (record) => {
      await mkdir(folder, { recursive: true });
      const temporary = `${fileOf(record.key)}.${process.pid}.tmp`;
      await writeFile(temporary, JSON.stringify(record));
      await rename(temporary, fileOf(record.key));
    },
  };
};

let nextCallAt = 0;

const waitForTurn = async () => {
  const now = Date.now();
  const at = Math.max(now, nextCallAt);
  if (at - now > LONGEST_WAIT_MS) throw new Error('Too many squad lists waiting');
  nextCallAt = at + CALL_GAP_MS;
  await new Promise((resolve) => setTimeout(resolve, at - now));
};

type SquadAnswer = {
  readonly errors?: unknown;
  readonly response?: readonly { readonly players?: readonly SquadPlayer[] }[];
};

const askForSquad = async (teamId: number): Promise<readonly SquadPlayer[]> => {
  const apiKey = process.env.FOOTBALL_API_KEY?.trim();
  if (!apiKey) throw new Error('FOOTBALL_API_KEY is not set');
  await waitForTurn();
  const response = await fetch(`${API_URL}/players/squads?team=${teamId}`, {
    headers: { 'x-apisports-key': apiKey },
    cache: 'no-store',
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  const answer = (await response.json()) as SquadAnswer;
  const players = answer.response?.[0]?.players;
  // Quota and rate errors come back as a 200 with no squad in it.
  if (!response.ok || !players) throw new Error('No squad list from API-Football');
  return players.map(({ id, name }) => ({ id, name }));
};

const isSquad = (value: unknown): value is readonly SquadPlayer[] => Array.isArray(value);

/** Squad lists are kept too, so one call covers every contender at a club. */
const squadReader = (cache: CacheStore) => {
  const pending = new Map<number, Promise<readonly SquadPlayer[]>>();

  const load = async (teamId: number) => {
    const key = `photo-squad:${teamId}`;
    const saved = await cache.read(key);
    const squad = saved && isSquad(saved.value) ? saved.value : null;
    if (squad && saved && saved.expiresAt > Date.now()) return squad;
    try {
      const fresh = await askForSquad(teamId);
      await cache.write(key, { value: fresh, expiresAt: Date.now() + SQUAD_TTL_MS });
      return fresh;
    } catch (cause) {
      // An old squad list is better than no photo.
      if (squad) return squad;
      throw cause;
    }
  };

  return (club: string): Promise<readonly SquadPlayer[]> => {
    const teamId = CLUB_API_IDS[club];
    if (teamId === undefined) return Promise.resolve([]);
    const running = pending.get(teamId);
    if (running) return running;
    const request = load(teamId).finally(() => pending.delete(teamId));
    pending.set(teamId, request);
    return request;
  };
};

const download = async (playerId: number) => {
  const response = await fetch(`${PHOTO_URL}/${playerId}.png`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (response.status === 404) return null;
  const contentType = response.headers.get('content-type') ?? '';
  if (!response.ok || !contentType.startsWith('image/')) throw new Error('No photo from API-Football');
  return { bytes: Buffer.from(await response.arrayBuffer()), contentType };
};

const createServerPhotos = () => {
  const keys = supabaseServerKeys();
  const store = keys
    ? createSupabasePhotoStore(keys.url, keys.serviceRoleKey)
    : createFilePhotoStore(path.join(directory(), 'photos'));
  const cache = keys
    ? createSupabaseCacheStore(keys.url, keys.serviceRoleKey)
    : createFileCacheStore(directory());
  return createPhotoService({ store, squadOf: squadReader(cache), download });
};

let service: ReturnType<typeof createServerPhotos> | null = null;

export const playerPhoto = (contender: Contender) => (service ??= createServerPhotos())(contender);
