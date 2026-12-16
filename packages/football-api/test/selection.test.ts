import { describe, expect, it, vi } from 'vitest';
import type { ApiFixtureItem, ApiStanding } from '../src/api-types';
import {
  createTtlCache,
  matchInterest,
  matchweekOf,
  selectMatches,
  type CacheStore,
  type StoredEntry,
} from '../src';

const LAGOS = 'Africa/Lagos';

describe('matchweekOf', () => {
  it('puts Friday to Monday in one weekend block', () => {
    const weekend = ['2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07'];
    // Friday morning, Sunday night and late Monday in Lagos all land in the same block.
    for (const instant of ['2026-12-04T08:00:00Z', '2026-12-06T22:30:00Z', '2026-12-07T22:00:00Z']) {
      expect(matchweekOf(new Date(instant), LAGOS).dates).toEqual(weekend);
    }
  });

  it('puts Tuesday to Thursday in one midweek block', () => {
    const midweek = ['2026-12-01', '2026-12-02', '2026-12-03'];
    expect(matchweekOf(new Date('2026-12-01T10:00:00Z'), LAGOS).dates).toEqual(midweek);
    expect(matchweekOf(new Date('2026-12-03T20:00:00Z'), LAGOS).dates).toEqual(midweek);
  });

  it('uses the Lagos date, not UTC, around midnight', () => {
    // 23:30 UTC on Monday is 00:30 Tuesday in Lagos: the midweek block.
    expect(matchweekOf(new Date('2026-11-30T23:30:00Z'), LAGOS).dates[0]).toBe('2026-12-01');
  });
});

const team = (id: number) => ({ id, name: `Club ${id}`, logo: '' });

const match = (id: number, leagueId: number, homeId: number, awayId: number): ApiFixtureItem => ({
  fixture: { id, date: '2026-12-05T15:00:00+01:00', status: { short: 'NS', elapsed: null } },
  league: { id: leagueId, name: '', season: 2026 },
  teams: { home: { ...team(homeId), winner: null }, away: { ...team(awayId), winner: null } },
  goals: { home: null, away: null },
  score: {
    halftime: { home: null, away: null },
    fulltime: { home: null, away: null },
    extratime: { home: null, away: null },
    penalty: { home: null, away: null },
  },
});

const record = { played: 10, win: 0, draw: 0, lose: 0, goals: { for: 10, against: 10 } };
/** A 20-club table where team id = rank. */
const TABLE: ApiStanding[] = Array.from({ length: 20 }, (_, index) => ({
  rank: index + 1,
  team: team(index + 1),
  points: 0,
  goalsDiff: 0,
  all: record,
  home: record,
  away: record,
}));

describe('matchInterest', () => {
  it('rates top-of-the-table clashes above relegation scraps', () => {
    const topClash = matchInterest(match(1, 39, 1, 2), TABLE);
    const midTable = matchInterest(match(2, 39, 9, 11), TABLE);
    const bottom = matchInterest(match(3, 39, 19, 20), TABLE);
    const mismatch = matchInterest(match(4, 39, 1, 20), TABLE);
    expect(topClash).toBeGreaterThan(midTable);
    expect(midTable).toBeGreaterThan(bottom);
    expect(topClash).toBeGreaterThan(mismatch);
  });

  it('gives cup ties and tables not yet known fixed scores', () => {
    expect(matchInterest(match(1, 2, 1, 2), null)).toBe(0.7);
    expect(matchInterest(match(1, 39, 1, 2), null)).toBe(0.5);
  });
});

describe('selectMatches', () => {
  const candidate = (id: number, leagueId: number, interest: number) => ({
    item: match(id, leagueId, 1, 2),
    interest,
  });

  it('takes every league’s best match before any league’s second, up to two each', () => {
    const chosen = selectMatches([
      candidate(1, 39, 0.9),
      candidate(2, 39, 0.8),
      candidate(3, 39, 0.7),
      candidate(4, 140, 0.4),
      candidate(5, 140, 0.3),
      candidate(6, 94, 0.2),
    ]);
    expect(chosen).toEqual([1, 4, 6, 2, 5]);
  });

  it('stops at the total, keeping the strongest second picks', () => {
    const leagues = [39, 140, 135, 78, 61, 2, 88, 94];
    const candidates = leagues.flatMap((leagueId, index) => [
      candidate(leagueId * 10, leagueId, 0.9 - index * 0.05),
      candidate(leagueId * 10 + 1, leagueId, 0.5 - index * 0.05),
    ]);
    const chosen = selectMatches(candidates, { perLeague: 2, total: 10 });
    expect(chosen).toHaveLength(10);
    expect(chosen.slice(0, 8)).toEqual(leagues.map((leagueId) => leagueId * 10));
    expect(chosen.slice(8)).toEqual([391, 1401]);
  });
});

describe('cache with a store', () => {
  const memoryStore = (initial: Record<string, StoredEntry> = {}) => {
    const rows = new Map(Object.entries(initial));
    const store: CacheStore = {
      read: async (key) => rows.get(key) ?? null,
      write: async (key, entry) => void rows.set(key, entry),
    };
    return { rows, store };
  };

  it('reuses a stored answer instead of calling the API, even after a restart', async () => {
    const { rows, store } = memoryStore();
    const load = vi.fn(async () => 'fixtures');
    await createTtlCache(() => 1000, store).get('day:2026-12-05', () => 60_000, load);
    await vi.waitFor(() =>
      expect(rows.get('day:2026-12-05')).toEqual({ value: 'fixtures', expiresAt: 61_000 }),
    );

    // A fresh cache, as after a server restart: the stored answer is used.
    const restarted = await createTtlCache(() => 2000, store).get('day:2026-12-05', () => 60_000, load);
    expect(restarted).toBe('fixtures');
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('refreshes expired answers, but falls back to them when the API fails', async () => {
    const { store } = memoryStore({ key: { value: 'old', expiresAt: 500 } });
    expect(
      await createTtlCache(() => 1000, store).get(
        'key',
        () => 1,
        async () => 'new',
      ),
    ).toBe('new');

    const failing = memoryStore({ key: { value: 'old', expiresAt: 500 } });
    const answer = await createTtlCache(() => 1000, failing.store).get(
      'key',
      () => 1,
      async () => {
        throw new Error('quota');
      },
    );
    expect(answer).toBe('old');
  });

  it('keeps working when the store is down', async () => {
    const broken: CacheStore = {
      read: async () => {
        throw new Error('db down');
      },
      write: async () => {
        throw new Error('db down');
      },
    };
    expect(
      await createTtlCache(() => 0, broken).get(
        'key',
        () => 1,
        async () => 'fresh',
      ),
    ).toBe('fresh');
  });
});

describe('selectMatches: cups fill spare places', () => {
  const pick = (id: number, leagueId: number, interest: number) => ({
    item: match(id, leagueId, 1, 2),
    interest,
  });

  it('keeps cups out while the leagues fill the list, and brings them in when they don’t', () => {
    const cups = [pick(90, 48, 0.7), pick(91, 1168, 0.7)];
    const full = selectMatches([pick(1, 39, 0.9), pick(2, 39, 0.8), ...cups], { perLeague: 2, total: 2 });
    expect(full).toEqual([1, 2]);
    const quiet = selectMatches([pick(1, 39, 0.9), ...cups], { perLeague: 2, total: 10 });
    expect(quiet).toEqual([1, 90, 91]);
  });

  it('counts the Champions League as a main competition', () => {
    expect(selectMatches([pick(1, 2, 0.7), pick(2, 39, 0.9)], { perLeague: 1, total: 1 })).toEqual([2]);
    expect(selectMatches([pick(1, 2, 0.7), pick(2, 48, 0.9)], { perLeague: 1, total: 1 })).toEqual([1]);
  });
});
