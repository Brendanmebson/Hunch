import 'server-only';
import path from 'node:path';
import {
  ApiFootballError,
  cacheKeyPrefix,
  createApiFootballClient,
  createFootballDataClient,
  createFootballFeed,
  createHybridClient,
  createTtlCache,
  prefixedStore,
  withRecording,
  type CacheStore,
  type FootballClient,
  type FootballFeed,
} from '@hunch/football-api';
import { SEED_TIME_ZONE } from '@hunch/supabase';
import { NextResponse } from 'next/server';
import { appConfig } from '@/lib/config';
import { createFileCacheStore, createSupabaseCacheStore } from './cache-stores';
import { createSupabaseFootballSaver } from './football-records';

const supabaseServerKeys = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return url && serviceRoleKey ? { url, serviceRoleKey } : null;
};

/**
 * Where API answers are kept between requests and restarts: the Supabase
 * football_cache table once the project is set up, a local folder until then.
 */
const cacheStore = (provider: Provider, hybrid: boolean): CacheStore => {
  const keys = supabaseServerKeys();
  const store = keys
    ? createSupabaseCacheStore(keys.url, keys.serviceRoleKey)
    : createFileCacheStore(path.join(process.cwd(), '.football-cache'));
  return prefixedStore(store, cacheKeyPrefix(hybrid ? 'hybrid' : provider.name));
};

type Provider = { readonly name: 'football-data' | 'api-football'; readonly apiKey: string };

/**
 * football-data.org when FOOTBALL_DATA_API_KEY is set: its free plan has the current
 * season. Otherwise API-Football, whose free plan only has old seasons, so it needs a paid key.
 */
const configuredProvider = (): Provider | null => {
  const footballDataKey = process.env.FOOTBALL_DATA_API_KEY?.trim();
  if (footballDataKey) return { name: 'football-data', apiKey: footballDataKey };
  const apiFootballKey = process.env.FOOTBALL_API_KEY?.trim();
  return apiFootballKey ? { name: 'api-football', apiKey: apiFootballKey } : null;
};

/**
 * Once Supabase is set up, every club, squad and table the API sends is also saved
 * to the teams, players, standings and team_leagues tables as it arrives.
 */
const footballClient = (provider: Provider): FootballClient => {
  const client =
    provider.name === 'football-data'
      ? createFootballDataClient({ apiKey: provider.apiKey })
      : createApiFootballClient({ apiKey: provider.apiKey });
  const keys = supabaseServerKeys();
  if (!keys) return client;
  return withRecording(client, {
    provider: provider.name,
    save: createSupabaseFootballSaver(keys.url, keys.serviceRoleKey),
    // A failed save never fails the page, but it belongs in the host's server logs.
    // eslint-disable-next-line no-console
    onError: (cause) => console.error('Saving football data failed', cause),
  });
};

/**
 * With both keys set, football-data.org serves the leagues it covers and API-Football
 * the cups and internationals its plan lacks. Null when either key is missing.
 */
const cupsClient = (provider: Provider): FootballClient | null => {
  if (provider.name !== 'football-data') return null;
  const apiFootballKey = process.env.FOOTBALL_API_KEY?.trim();
  return apiFootballKey ? createApiFootballClient({ apiKey: apiFootballKey }) : null;
};

/** One feed per server process, so its memory cache is shared by every request. */
let feed: FootballFeed | null = null;

const serverFeed = (): FootballFeed | null => {
  if (!appConfig.features.footballApi) return null;
  const provider = configuredProvider();
  if (!provider) return null;
  const cups = cupsClient(provider);
  const leagues = footballClient(provider);
  feed ??= createFootballFeed({
    client: cups ? createHybridClient(leagues, cups) : leagues,
    timeZone: SEED_TIME_ZONE,
    cache: createTtlCache(Date.now, cacheStore(provider, cups !== null)),
  });
  return feed;
};

/** The clubs playing in the matches on the list, or none when the feed is off. */
export const playingClubs = async (): Promise<readonly string[]> => {
  const fixtures = (await serverFeed()?.listFixtures()) ?? [];
  return fixtures.flatMap((fixture) => [fixture.home.name, fixture.away.name]);
};

const error = (status: number, code: string, message: string) =>
  NextResponse.json({ error: code, message }, { status });

/**
 * Runs one feed call for a route: 503 when the feed is off or has no key,
 * 404 when it answers null, 502 when API-Football fails and nothing is cached.
 */
export const respondFromFeed = async <T>(read: (feed: FootballFeed) => Promise<T | null>) => {
  const current = serverFeed();
  if (!current) {
    return error(
      503,
      'football_api_disabled',
      'Set NEXT_PUBLIC_HUNCH_FOOTBALL_API_ENABLED and FOOTBALL_DATA_API_KEY (or FOOTBALL_API_KEY).',
    );
  }
  try {
    const result = await read(current);
    return result === null ? error(404, 'not_found', 'No such fixture.') : NextResponse.json(result);
  } catch (cause) {
    if (!(cause instanceof ApiFootballError)) throw cause;
    // The provider's reason (quota, plan, bad key) helps when setting up; it never contains the key.
    return NextResponse.json(
      {
        error: 'football_api_failed',
        message: 'The football data provider didn’t answer.',
        detail: cause.message,
      },
      { status: 502 },
    );
  }
};

/** One fixture for a page's share preview: from the live feed when it's on, otherwise null. Never throws. */
export const feedFixture = async (fixtureId: string) => {
  try {
    return (await serverFeed()?.getFixture(fixtureId)) ?? null;
  } catch {
    return null;
  }
};
