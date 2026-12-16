import { describe, expect, it } from 'vitest';
import { createMemoryStorage, createSeedDataSource } from '../src';

const source = createSeedDataSource({
  storage: createMemoryStorage(),
  now: () => new Date('2026-11-29T09:00:00Z'),
  replyDelayMs: null,
    roll: () => 0,
});

describe('week recap', () => {
  it('ranks a group by points, the player included', async () => {
    const group = (await source.listGroups()).find((candidate) => candidate.kind === 'private');
    const rows = await source.getWeekRecap(group?.id ?? '');
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.map((row) => row.points)).toEqual(rows.map((row) => row.points).toSorted((a, b) => b - a));
    expect(rows.some((row) => row.playerName === 'You')).toBe(true);
  });

  it('is empty for a group the player is not in', async () => {
    expect(await source.getWeekRecap('nope')).toEqual([]);
  });
});
