import { describe, expect, it } from 'vitest';
import { createMemoryStorage, createSeedDataSource, SEED_STATE_KEY } from '../src';

const source = (stored: Record<string, unknown> = {}) =>
  createSeedDataSource({
    storage: createMemoryStorage({ [SEED_STATE_KEY]: JSON.stringify(stored) }),
    now: () => new Date('2026-11-29T09:00:00Z'),
    replyDelayMs: null,
    roll: () => 0,
  });

const privateGroupId = async (): Promise<string> =>
  (await source().listGroups()).find((group) => group.kind === 'private')?.id ?? '';

describe('custom group scoring', () => {
  it('is locked, and refuses changes, until the group has the perk', async () => {
    const id = await privateGroupId();
    expect(await source().getGroupScoring(id)).toEqual({ rules: {}, isUnlocked: false, canEdit: false });
    await expect(source().setGroupScoring(id, { Result: 5 })).rejects.toThrow();
  });

  it('saves points once unlocked, and they reach the weekly recap', async () => {
    const id = await privateGroupId();
    const data = source({ groupPerks: { [id]: ['gp-score'] } });
    const standard = await data.getWeekRecap(id);
    const zero = {
      Result: 0,
      Goals: 0,
      Score: 0,
      Handicap: 0,
      Combos: 0,
      Goalscorer: 0,
      Players: 0,
      Corners: 0,
      Cards: 0,
      Specials: 0,
    };
    await data.setGroupScoring(id, zero);
    expect((await data.getGroupScoring(id)).rules).toEqual(zero);
    expect(standard.some((row) => row.points > 0)).toBe(true);
    expect((await data.getWeekRecap(id)).every((row) => row.points === 0)).toBe(true);
  });
});
