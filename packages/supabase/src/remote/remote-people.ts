import { divisionName, isDivisionTier } from '@hunch/scoring';
import type { FanBase, PlayerPage, PlayerRow } from '@hunch/types';
import type { HunchSupabaseClient } from '../config';
import { SocialError, type PeopleSource, type SocialProblem } from '../people';
import { toDomainError } from './errors';

const SERVER_PROBLEMS: readonly SocialProblem[] = ['unknown_player', 'blocked', 'follow_limit'];

type RpcResult = { readonly data: unknown; readonly error: { readonly message: string } | null };

/** The rows or page an RPC returned, or the reason it was refused. */
const dataOrThrow = ({ data, error }: RpcResult): unknown => {
  if (!error) return data;
  const problem = SERVER_PROBLEMS.find((code) => code === error.message.trim());
  throw problem ? new SocialError(problem) : toDomainError(error);
};

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const toRow = (raw: unknown): PlayerRow | null => {
  if (!isRecord(raw)) return null;
  const { username, name, tier, rank, isFollowing, followsYou } = raw;
  if (typeof username !== 'string' || typeof name !== 'string') return null;
  if (typeof rank !== 'number' || typeof isFollowing !== 'boolean' || typeof followsYou !== 'boolean') {
    return null;
  }
  return {
    username,
    name,
    division: divisionName(typeof tier === 'number' && isDivisionTier(tier) ? tier : 1),
    rank,
    isFollowing,
    followsYou,
  };
};

const toRows = (raw: unknown): readonly PlayerRow[] =>
  Array.isArray(raw)
    ? raw.flatMap((item): PlayerRow[] => {
        const row = toRow(item);
        return row ? [row] : [];
      })
    : [];

const toFanBase = (raw: unknown): FanBase => {
  const fans = isRecord(raw) ? raw : {};
  return {
    friends: toRows(fans.friends),
    followers: toRows(fans.followers),
    following: toRows(fans.following),
  };
};

const toPage = (raw: unknown): PlayerPage | null => {
  const row = toRow(raw);
  if (!row || !isRecord(raw)) return null;
  return {
    ...row,
    favouriteClub: typeof raw.favouriteClub === 'string' ? raw.favouriteClub : null,
    points: typeof raw.points === 'number' ? raw.points : 0,
    fans: toFanBase(raw.fans),
    lastPrediction: null,
    isBlocked: raw.isBlocked === true,
    proUntil: null,
    yourPresents: [],
  };
};

const refuse = async (): Promise<never> => {
  throw new SocialError('unavailable');
};

/**
 * Following, friends, blocking, search and profile pages are real. Messages, coins, presents,
 * invites and head-to-heads have no tables yet, so they say they aren't switched on.
 */
export const createRemotePeople = (supabase: HunchSupabaseClient): PeopleSource => ({
  isAvailable: true,
  search: async (query) => toRows(dataOrThrow(await supabase.rpc('search_players', { p_query: query }))),
  getPlayer: async (username) =>
    toPage(dataOrThrow(await supabase.rpc('get_player', { p_username: username }))),
  getMyFans: async () => {
    const rows = toRows(dataOrThrow(await supabase.rpc('my_fans')));
    return {
      friends: rows.filter((row) => row.isFollowing && row.followsYou),
      followers: rows.filter((row) => row.followsYou),
      following: rows.filter((row) => row.isFollowing),
    };
  },
  setFollowing: async (username, following) => {
    dataOrThrow(await supabase.rpc('set_following', { p_username: username, p_following: following }));
  },
  setBlocked: async (username, blocked) => {
    dataOrThrow(await supabase.rpc('set_blocked', { p_username: username, p_blocked: blocked }));
  },
  report: refuse,
  listThreads: async () => [],
  getThread: async () => null,
  send: refuse,
  answerRequest: refuse,
  sendCoins: refuse,
  requestCoins: refuse,
  sendPresent: refuse,
  inviteToGroup: refuse,
  challenge: refuse,
  answer: refuse,
  subscribe: () => () => undefined,
});
