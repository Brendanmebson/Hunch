import type { Fixture } from '@hunch/types';
import { describe, expect, it } from 'vitest';
import { createMemoryStorage, createSeedDataSource, type FixtureFeed } from '../src';

const NOW = new Date('2026-12-02T15:00:00Z');

const fixture = (id: string, kickoffAt: string): Fixture => ({
  id,
  league: 'Premier League',
  kickoffAt,
  home: { name: 'Arsenal', colour: '#ef0107', logoUrl: 'https://media.api-sports.io/football/teams/42.png' },
  away: { name: 'Newcastle', colour: '#241f20' },
  homeRate: 1.8,
  awayRate: 0.9,
  isCup: false,
  status: { kind: 'scheduled' },
});

const LATER = fixture('af-1', '2026-12-02T20:00:00Z');
const STARTED = fixture('af-2', '2026-12-02T14:00:00Z');
// A week's slip needs three matches, so these round it out.
const OTHER_LATE = [fixture('af-3', '2026-12-03T20:00:00Z'), fixture('af-4', '2026-12-04T20:00:00Z')];
const EXTRA_PICKS = { 'af-3': { res: 'H' }, 'af-4': { res: 'H' } };

const feed: FixtureFeed = {
  listFixtures: async () => [STARTED, LATER, ...OTHER_LATE],
  listAllFixtures: async () => [STARTED, LATER, ...OTHER_LATE],
  getMatchGoals: async () => null,
  getMatchEvents: async () => null,
  getFixture: async (id) => [STARTED, LATER, ...OTHER_LATE].find((candidate) => candidate.id === id) ?? null,
  getOutcome: async (id) => (id === 'af-2' ? { h1: 1, a1: 0, h2: 0, a2: 0 } : null),
  getFixtureStats: async () => ({ homeForm: [], awayForm: [], headToHead: [], table: null }),
};

const source = () =>
  createSeedDataSource({
    storage: createMemoryStorage({}),
    now: () => NOW,
    fixtureFeed: feed,
    replyDelayMs: null,
    roll: () => 0,
  });

describe('seed data source with a fixture feed', () => {
  it('serves the feed’s fixtures, results and stats instead of the sample matchday', async () => {
    const data = source();
    expect((await data.listFixtures()).map((candidate) => candidate.id)).toEqual([
      'af-2',
      'af-1',
      'af-3',
      'af-4',
    ]);
    expect(await data.getFixture('che-avl')).toBeNull();
    expect(await data.getOutcome('af-2')).toEqual({ h1: 1, a1: 0, h2: 0, a2: 0 });
    expect(await data.getFixtureStats('af-1')).toMatchObject({ table: null });
  });

  it('locks picks on the real clock', async () => {
    const data = source();
    await data.listFixtures();
    expect(data.now()).toEqual(NOW);
    const results = await data.savePicks({ 'af-1': { res: 'H' }, 'af-2': { res: 'H' }, ...EXTRA_PICKS });
    expect(results).toEqual([
      { status: 'saved', fixtureId: 'af-1' },
      { status: 'locked', fixtureId: 'af-2' },
      { status: 'saved', fixtureId: 'af-3' },
      { status: 'saved', fixtureId: 'af-4' },
    ]);
  });

  it('closes every match in a matchweek at its deadline, even before its own kick-off', async () => {
    const data = createSeedDataSource({
      storage: createMemoryStorage({}),
      now: () => NOW,
      fixtureFeed: { ...feed, listFixtures: async () => [{ ...LATER, lockAt: '2026-12-02T14:00:00Z' }] },
      replyDelayMs: null,
      roll: () => 0,
    });
    await data.listFixtures();
    expect(await data.savePicks({ 'af-1': { res: 'H' } })).toEqual([{ status: 'locked', fixtureId: 'af-1' }]);
  });

  it('can save picks on a fixture opened directly, before the list has loaded', async () => {
    const data = source();
    await Promise.all(['af-1', 'af-3', 'af-4'].map((id) => data.getFixture(id)));
    const results = await data.savePicks({ 'af-1': { res: 'A' }, ...EXTRA_PICKS });
    expect(results[0]).toEqual({ status: 'saved', fixtureId: 'af-1' });
  });

  it('refuses a slip that covers fewer than three matches in a week', async () => {
    const data = source();
    await data.listFixtures();
    expect(await data.savePicks({ 'af-1': { res: 'A' }, 'af-3': { res: 'A' } })).toEqual([
      { status: 'too_few_matches', fixtureId: 'af-1' },
      { status: 'too_few_matches', fixtureId: 'af-3' },
    ]);
    expect((await data.getMyPicks())['af-1']).toBeUndefined();
  });
});

describe('progress with a fixture feed', () => {
  const FINISHED: Fixture = {
    ...fixture('af-3', '2026-12-01T20:00:00Z'),
    status: { kind: 'finished', score: [2, 1], halfTime: [1, 0] },
  };
  const finishedFeed: FixtureFeed = {
    ...feed,
    listFixtures: async () => [FINISHED, LATER],
    getOutcome: async (id) => (id === 'af-3' ? { h1: 1, a1: 0, h2: 1, a2: 1, goals: [] } : null),
  };

  it('scores the week even when asked before anything has loaded the fixture list', async () => {
    const data = createSeedDataSource({
      storage: createMemoryStorage({}),
      now: () => NOW,
      fixtureFeed: finishedFeed,
      replyDelayMs: null,
      roll: () => 0,
    });
    // No listFixtures() first: the division must load what it needs itself.
    const { division } = await data.getProgress();
    expect(division.rows.some((row) => row.total > 0)).toBe(true);
  });
});
