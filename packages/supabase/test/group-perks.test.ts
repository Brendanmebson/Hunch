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

describe('group crest and season league', () => {
  it('are locked without the perks', async () => {
    const id = await privateGroupId();
    expect(await source().getGroupCrest(id)).toEqual({ crest: null, isUnlocked: false, canEdit: false });
    expect(await source().getSeasonTable(id)).toEqual({ isUnlocked: false, rows: [] });
    await expect(
      source().setGroupCrest(id, { shape: 'circle', colour: '#111827', letters: 'A' }),
    ).rejects.toThrow();
  });

  it('save and remove a crest once unlocked', async () => {
    const id = await privateGroupId();
    const data = source({ groupPerks: { [id]: ['gp-crest'] } });
    const crest = { shape: 'circle', colour: '#111827', letters: 'AB' } as const;
    await data.setGroupCrest(id, crest);
    expect((await data.getGroupCrest(id)).crest).toEqual(crest);
    await data.setGroupCrest(id, null);
    expect((await data.getGroupCrest(id)).crest).toBeNull();
  });

  it('rank the group over the season once unlocked', async () => {
    const id = await privateGroupId();
    const table = await source({ groupPerks: { [id]: ['gp-league'] } }).getSeasonTable(id);
    expect(table.isUnlocked).toBe(true);
    expect(table.rows.some((row) => row.playerName === 'You')).toBe(true);
  });
});
