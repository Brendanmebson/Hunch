import { describe, expect, it } from 'vitest';
import { createMemoryStorage, createSeedDataSource, GLOBAL_GROUP_ID, SEED_STATE_KEY } from '../src';

const MATCHDAY = new Date('2026-11-29T09:00:00Z');
const source = (stored: Record<string, string> = {}) =>
  createSeedDataSource({ storage: createMemoryStorage(stored), now: () => MATCHDAY });

describe('seed data source', () => {
  it("serves the prototype's 16 fixtures on today's date in Lagos time", async () => {
    const fixtures = await source().listFixtures();
    expect(fixtures).toHaveLength(16);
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

  it('starts at 350 coins and sums the ledger', async () => {
    expect(await source().getCoinBalance()).toBe(350);
    expect(
      await source({ [SEED_STATE_KEY]: JSON.stringify({ coinLedger: [20, -40] }) }).getCoinBalance(),
    ).toBe(330);
  });

  it('ignores corrupt stored state', async () => {
    expect(await source({ [SEED_STATE_KEY]: '{not json' }).getCoinBalance()).toBe(350);
  });
});
