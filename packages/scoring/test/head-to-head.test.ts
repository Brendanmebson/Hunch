import { describe, expect, it } from 'vitest';
import { buildHeadToHead, type HeadToHeadWeek } from '../src';

const week = (weekStart: string, totals: readonly (readonly [string, number])[]): HeadToHeadWeek => ({
  weekStart,
  players: totals.map(([playerName, total]) => ({ playerName, total })),
});

describe('buildHeadToHead', () => {
  const result = buildHeadToHead(
    [
      week('2026-12-14', [
        ['you', 9],
        ['ada', 1],
        ['bo', 0],
      ]),
      week('2026-12-07', [
        ['you', 5],
        ['ada', 2],
        ['bo', 7],
      ]),
      week('2026-11-30', [
        ['bo', 4],
        ['you', 4],
        ['ada', 1],
      ]),
    ],
    'you',
  );

  it('ranks wins above draws, leaving the week in progress out', () => {
    expect(result.table.map((row) => [row.playerName, row.won, row.drawn, row.lost, row.points])).toEqual([
      ['you', 1, 1, 0, 4],
      ['bo', 0, 1, 0, 1],
      ['ada', 0, 0, 1, 0],
    ]);
  });

  it('gives your match this week and the earlier ones', () => {
    expect(result.thisWeek).toMatchObject({ opponent: 'ada', yourTotal: 9, theirTotal: 1 });
    expect(result.history.map((meeting) => meeting.opponent)).toEqual(['ada', 'bo']);
  });
});
