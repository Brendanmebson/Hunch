import {
  SEED_OUTCOMES,
  SEED_STATE_KEY,
  seedFixtures,
  type FixtureFeed,
  type KeyValueStorage,
} from '@hunch/supabase';
import type { Fixture, MatchEvent, MatchGoal, Outcome, PickSet } from '@hunch/types';

export const DEMO_LIVE_ID = 'demo-live';
export const DEMO_FINISHED_ID = 'demo-finished';

const MINUTE_MS = 60_000;
const LIVE_MINUTE = 52;
const FINISHED_AGO_MS = 3 * 60 * MINUTE_MS;

/** The two sample slips every player gets: one on a match in play, one on a settled match. */
const DEMO_PICKS: Readonly<Record<string, PickSet>> = {
  [DEMO_LIVE_ID]: { '1x2': 'H', 'ou2.5': 'O', btts: 'Y' },
  [DEMO_FINISHED_ID]: { '1x2': 'H', 'ou1.5': 'O', btts: 'Y', any: 'H0' },
};

const LIVE_GOALS: readonly MatchGoal[] = [
  { side: 'H', minute: 34, extra: null, scorer: 'Bukayo Saka', kind: 'goal' },
];

const FINISHED_GOALS: readonly MatchGoal[] = [
  { side: 'H', minute: 23, extra: null, scorer: 'Cole Palmer', kind: 'goal' },
  { side: 'A', minute: 58, extra: null, scorer: 'Ollie Watkins', kind: 'goal' },
  { side: 'H', minute: 77, extra: null, scorer: 'Nicolas Jackson', kind: 'penalty' },
];

const asEvents = (goals: readonly MatchGoal[]): MatchEvent[] =>
  goals.map(({ side, minute, extra, kind, scorer }) => ({
    side,
    minute,
    extra,
    kind,
    player: scorer,
    other: null,
  }));

const demoFixtures = (now: Date): readonly Fixture[] => {
  const byId = new Map(seedFixtures(now).map((fixture) => [fixture.id, fixture]));
  const live = byId.get('ars-new');
  const finished = byId.get('che-avl');
  if (!live || !finished) return [];
  return [
    {
      ...live,
      id: DEMO_LIVE_ID,
      kickoffAt: new Date(now.getTime() - LIVE_MINUTE * MINUTE_MS).toISOString(),
      status: { kind: 'live', minute: LIVE_MINUTE, score: [1, 0] },
    },
    {
      ...finished,
      id: DEMO_FINISHED_ID,
      kickoffAt: new Date(now.getTime() - FINISHED_AGO_MS).toISOString(),
      status: { kind: 'finished', score: [2, 1], halfTime: [1, 0] },
    },
  ];
};

/** The real feed, plus a live match and a finished one that are always there, so every state can be seen. */
export const withDemoMatches = (feed: FixtureFeed, now: () => Date = () => new Date()): FixtureFeed => {
  const demo = (fixtureId: string) => demoFixtures(now()).find((fixture) => fixture.id === fixtureId);
  const goalsOf = (fixtureId: string) =>
    fixtureId === DEMO_LIVE_ID ? LIVE_GOALS : fixtureId === DEMO_FINISHED_ID ? FINISHED_GOALS : null;
  return {
    listFixtures: async () => [...demoFixtures(now()), ...(await feed.listFixtures())],
    listAllFixtures: async () => [...demoFixtures(now()), ...(await feed.listAllFixtures())],
    getFixture: async (fixtureId) => demo(fixtureId) ?? feed.getFixture(fixtureId),
    getOutcome: async (fixtureId): Promise<Outcome | null> =>
      fixtureId === DEMO_FINISHED_ID
        ? (SEED_OUTCOMES['che-avl'] ?? null)
        : fixtureId === DEMO_LIVE_ID
          ? null
          : feed.getOutcome(fixtureId),
    getMatchGoals: async (fixtureId) => goalsOf(fixtureId) ?? feed.getMatchGoals(fixtureId),
    getMatchEvents: async (fixtureId) => {
      const goals = goalsOf(fixtureId);
      return goals ? asEvents(goals) : feed.getMatchEvents(fixtureId);
    },
    getFixtureStats: async (fixtureId) => (demo(fixtureId) ? null : feed.getFixtureStats(fixtureId)),
  };
};

const SEEDED_FLAG = 'hunch-demo-slips-v1';

/** Gives the player the two sample slips once. Their own slips and anything they change later are left alone. */
export const seedDemoSlips = (storage: KeyValueStorage): void => {
  try {
    if (storage.read(SEEDED_FLAG)) return;
    const raw = storage.read(SEED_STATE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    const state = typeof parsed === 'object' && parsed !== null ? { ...parsed } : {};
    const existing =
      'myPicks' in state && typeof state.myPicks === 'object' && state.myPicks !== null ? state.myPicks : {};
    storage.write(SEED_STATE_KEY, JSON.stringify({ ...state, myPicks: { ...existing, ...DEMO_PICKS } }));
    storage.write(SEEDED_FLAG, '1');
  } catch {
    // Storage blocked: the demo matches still show, just without a saved slip.
  }
};
