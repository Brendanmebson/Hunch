import { buildGroupCall, pricesFor, type MarketFixture, type PlayerPicks } from '@hunch/markets';
import type { Outcome } from '@hunch/types';
import { describe, expect, it } from 'vitest';
import {
  buildTable,
  coinPackBonusPercent,
  isStreakBonusDue,
  markGroupCalls,
  rightPicksReward,
  visibleTableRows,
} from '../src';

const fixture: MarketFixture = {
  id: 'get-sev',
  home: { name: 'Getafe', colour: '#005999' },
  away: { name: 'Sevilla', colour: '#d8001e' },
  isCup: false,
  homeRate: 1.4,
  awayRate: 1.1,
};
const goalless: Outcome = { h1: 0, a1: 0, h2: 0, a2: 0, goals: [] };
const players: PlayerPicks[] = [
  { playerName: 'Ada', picks: { '1x2': 'D', cs: '0-0' } },
  { playerName: 'Tobi', picks: { '1x2': 'D', btts: 'N' } },
  { playerName: 'You', picks: { '1x2': 'H', dnb: 'H' } },
];

describe('buildTable', () => {
  const won = (market: string, option: string) => pricesFor(fixture)(market, option).points;
  const rows = buildTable([{ fixture, outcome: goalless }], () => players);

  it('ranks by points, then right picks', () => {
    expect(rows.map((row) => [row.rank, row.playerName, row.points])).toEqual([
      [1, 'Ada', won('1x2', 'D') + won('cs', '0-0')],
      [2, 'Tobi', won('1x2', 'D') + won('btts', 'N')],
      [3, 'You', 0],
    ]);
  });

  it('does not count void picks', () => {
    expect(rows.find((row) => row.playerName === 'You')).toMatchObject({ picks: 1, right: 0 });
  });

  it('shows the viewer below the cut', () => {
    expect(visibleTableRows(rows, 'You', 1).map((row) => row.playerName)).toEqual(['Ada', 'You']);
  });
});

describe('markGroupCalls', () => {
  it('marks each call right or wrong and skips calls the outcome cannot settle', () => {
    const summary = buildGroupCall(fixture, [...players, { playerName: 'Zee', picks: { dnb: 'H' } }]);
    const record = markGroupCalls(summary.calls, goalless);
    expect(record.marked.map((entry) => [entry.call.market.key, entry.isRight])).toEqual([['1x2', true]]);
    expect(record.rightCount).toBe(1);
  });
});

describe('rewards', () => {
  it('pays 3 coins per right pick, never negative', () => {
    expect(rightPicksReward(3)).toBe(9);
    expect(rightPicksReward(-2)).toBe(0);
  });

  it('pays the streak bonus once, from day 3', () => {
    expect(isStreakBonusDue(2, false)).toBe(false);
    expect(isStreakBonusDue(3, false)).toBe(true);
    expect(isStreakBonusDue(5, true)).toBe(false);
  });

  it('matches the prototype coin pack labels', () => {
    expect(
      [
        [250, 200],
        [700, 500],
        [1500, 1000],
        [4000, 2500],
      ].map(([coins = 0, naira = 1]) => coinPackBonusPercent(coins, naira)),
    ).toEqual([0, 12, 20, 28]);
  });
});
