import { describe, expect, it } from 'vitest';
import { createMemoryStorage, createSeedDataSource, GLOBAL_GROUP_ID, SEED_STATE_KEY } from '../src';

const MATCHDAY = new Date('2026-11-29T09:00:00Z');
const source = (stored: Record<string, string> = {}) =>
  createSeedDataSource({ storage: createMemoryStorage(stored), now: () => MATCHDAY });

describe('seed data source', () => {
  it("serves the prototype's 23 fixtures on today's date in Lagos time", async () => {
    const fixtures = await source().listFixtures();
    expect(fixtures).toHaveLength(23);
    expect(fixtures[0]).toMatchObject({ id: 'che-avl', kickoffAt: '2026-11-29T13:00:00+01:00' });
    expect(fixtures.find((fixture) => fixture.id === 'pil-kwa')?.isCup).toBe(true);
  });

  it('keeps the sample statuses: two finished, one live, the rest to come', async () => {
    const kinds = (await source().listFixtures()).map((fixture) => fixture.status.kind);
    expect(kinds.filter((kind) => kind === 'finished')).toHaveLength(2);
    expect(kinds.filter((kind) => kind === 'live')).toHaveLength(1);
  });

  it('returns full-time records only for finished matches', async () => {
    expect(await source().getOutcome('che-avl')).toMatchObject({ h1: 1, a1: 0, h2: 1, a2: 1 });
    expect(await source().getOutcome('liv-mci')).toBeNull();
  });

  it('lists Global first, then the private groups, then any the player joined', async () => {
    const names = (
      await source({ [SEED_STATE_KEY]: JSON.stringify({ joinedGroupIds: ['chu'] }) }).listGroups()
    ).map((group) => group.name);
    expect(names).toEqual(['Global', 'Babcock Boys', 'Office 5-a-side', 'Church Ballers']);
  });

  it('generates the same 60 Global handles as the prototype', async () => {
    const [global] = await source().listGroups();
    expect(global?.id).toBe(GLOBAL_GROUP_ID);
    expect(global?.memberNames).toHaveLength(60);
    expect(global?.memberNames.every((name) => /^[a-z]+_\d{2}(fc)?$/.test(name))).toBe(true);
  });

  it('starts at 100 coins and sums the ledger', async () => {
    expect(await source().getCoinBalance()).toBe(100);
    expect(
      await source({ [SEED_STATE_KEY]: JSON.stringify({ coinLedger: [20, -40] }) }).getCoinBalance(),
    ).toBe(80);
  });

  it('ignores corrupt stored state', async () => {
    expect(await source({ [SEED_STATE_KEY]: '{not json' }).getCoinBalance()).toBe(100);
  });
});

describe('seed picks', () => {
  it("starts with the prototype's picks on the finished Chelsea match, and sample slips for the rest", async () => {
    const picks = await source().getMyPicks();
    expect(picks).toMatchObject({
      'che-avl': { '1x2': 'H', 'ou1.5': 'O', btts: 'Y', any: 'H0' },
      'get-sev': { '1x2': 'D', btts: 'N' },
    });
    expect(Object.keys(picks).length).toBeGreaterThan(3);
  });

  it('simulates the same group picks every time, and adds You once you have picked', async () => {
    const data = source();
    const first = await data.listGroupPicks('bab', 'liv-mci');
    expect(await data.listGroupPicks('bab', 'liv-mci')).toEqual(first);
    expect(first.every((player) => player.playerName !== 'You')).toBe(true);
    const withYou = await data.listGroupPicks('bab', 'che-avl');
    expect(withYou.at(-1)?.playerName).toBe('You');
  });

  it('saves open matches and refuses started or contradicting ones', async () => {
    const data = source();
    const results = await data.savePicks({
      'liv-mci': { '1x2': 'A' },
      'ars-new': { '1x2': 'H' },
      'bri-ful': { cs: '2-1', tsf: 'N' },
      nope: { '1x2': 'H' },
    });
    expect(results.map((result) => result.status)).toEqual([
      'saved',
      'locked',
      'contradicts',
      'unknown_fixture',
    ]);
    const mine = await data.getMyPicks();
    expect(mine['liv-mci']).toEqual({ '1x2': 'A' });
    expect(mine['ars-new']).toBeUndefined();
  });

  it('clears a match when an empty pick set is saved', async () => {
    const data = source();
    await data.savePicks({ 'liv-mci': { '1x2': 'A' } });
    await data.savePicks({ 'liv-mci': {} });
    expect((await data.getMyPicks())['liv-mci']).toBeUndefined();
  });
});

describe('seed stats', () => {
  it('gives five form matches a side, five meetings and a league table', async () => {
    const stats = await source().getFixtureStats('liv-mci');
    expect(stats?.homeForm).toHaveLength(5);
    expect(stats?.headToHead).toHaveLength(5);
    expect(stats?.table?.leagueSize).toBe(20);
    expect(stats?.table?.rows.map((row) => row.club)).toContain('Liverpool');
  });

  it('has no table for a cup tie', async () => {
    expect((await source().getFixtureStats('pil-kwa'))?.table).toBeNull();
  });

  it('keeps deep stats locked until unlocked, which costs a stats pack', async () => {
    const data = source({ [SEED_STATE_KEY]: JSON.stringify({ coinLedger: [70] }) });
    expect(await data.getDeepStats('liv-mci', 'global')).toBeNull();
    await data.unlockDeepStats('liv-mci');
    expect(await data.getDeepStats('liv-mci', 'global')).not.toBeNull();
    expect(await data.getCoinBalance()).toBe(20);
    await data.unlockDeepStats('liv-mci');
    expect(await data.getCoinBalance()).toBe(20);
  });

  it('refuses to unlock without enough coins', async () => {
    const broke = source({ [SEED_STATE_KEY]: JSON.stringify({ coinLedger: [-95] }) });
    await expect(broke.unlockDeepStats('liv-mci')).rejects.toThrow('Not enough coins');
  });
});

describe('daily check-in', () => {
  it('happens by itself when a prediction is saved', async () => {
    const data = createSeedDataSource({ storage: createMemoryStorage({}), now: () => MATCHDAY });
    expect((await data.getRewards()).checkedInToday).toBe(false);
    await data.savePicks({ 'liv-mci': { '1x2': 'A' } });
    expect(await data.getRewards()).toMatchObject({ checkedInToday: true, streakDays: 3 });
  });
});
