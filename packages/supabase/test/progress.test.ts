import { describe, expect, it } from 'vitest';
import { createMemoryStorage, createSeedDataSource, YOU } from '../src';

const NOW = new Date('2026-12-02T10:00:00Z');

describe('seed progress', () => {
  const data = createSeedDataSource({ storage: createMemoryStorage(), now: () => NOW, replyDelayMs: null, roll: () => 0 });

  it('puts the player in a full Non-League division for this week', async () => {
    const { division } = await data.getProgress();
    expect(division).toMatchObject({ tier: 2, name: 'Non-League', weekStart: '2026-11-30' });
    expect(division.rows).toHaveLength(20);
    expect(division.rows.filter((row) => row.playerName === YOU)).toHaveLength(1);
  });

  it('ranks the division and marks both ends', async () => {
    const { rows } = (await data.getProgress()).division;
    expect(rows.map((row) => row.rank)).toEqual(Array.from({ length: 20 }, (_, index) => index + 1));
    expect(rows.slice(0, 3).every((row) => row.zone === 'promotion')).toBe(true);
    expect(rows.slice(-3).every((row) => row.zone === 'relegation')).toBe(true);
    for (const row of rows) expect(row.total).toBe(row.points + 10 * row.calledIt);
  });

  it('keeps the same rivals every time it is asked', async () => {
    const names = async () => (await data.getProgress()).division.rows.map((row) => row.playerName).sort();
    expect(await names()).toEqual(await names());
  });

  it('counts the starter picks on the finished match into the streak', async () => {
    const { streak } = await data.getProgress();
    expect(streak.best).toBeGreaterThanOrEqual(streak.current);
    expect(streak.best).toBeGreaterThan(0);
  });
});

describe('seed head-to-head and runs', () => {
  const data = createSeedDataSource({ storage: createMemoryStorage(), now: () => NOW, replyDelayMs: null, roll: () => 0 });

  it('gives the player one opponent from their division, with both totals', async () => {
    const { headToHead, division } = await data.getProgress();
    expect(headToHead.opponent).not.toBe(YOU);
    const opponent = division.rows.find((row) => row.playerName === headToHead.opponent);
    expect(opponent?.total).toBe(headToHead.theirTotal);
    expect(division.rows.find((row) => row.playerName === YOU)?.total).toBe(headToHead.yourTotal);
  });

  it('lists group members on a run, longest first', async () => {
    const [group] = await data.listGroups();
    const runs = await data.getGroupRuns(group?.id ?? '');
    expect(runs.every((entry) => entry.run > 0)).toBe(true);
    expect(runs.map((entry) => entry.run)).toEqual(runs.map((entry) => entry.run).toSorted((a, b) => b - a));
  });
});
