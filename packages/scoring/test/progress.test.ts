import { pricesFor, type MarketFixture, type PlayerPicks } from '@hunch/markets';
import type { Outcome } from '@hunch/types';
import { describe, expect, it } from 'vitest';
import {
  calledItStreak,
  headToHeadState,
  pairOpponents,
  divisionWeek,
  rankDivision,
  scoreWeek,
  tierAfter,
  zoneFor,
  type WeekScore,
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

/** Nine players back a home win, one backs the draw. 0–0 makes the draw a called-it pick. */
const players: PlayerPicks[] = [
  ...Array.from({ length: 9 }, (_, index) => ({ playerName: `fan${index}`, picks: { '1x2': 'H' } })),
  { playerName: 'You', picks: { '1x2': 'D' } },
];

const score = (playerName: string, points: number, right = points, calledIt = 0): WeekScore => ({
  playerName,
  points,
  right,
  calledIt: Array.from({ length: calledIt }, () => ({
    fixtureId: 'f',
    marketKey: '1x2',
    pickText: 'Result: Draw',
    share: 0.1,
  })),
});

describe('scoreWeek', () => {
  const week = scoreWeek([{ fixture, outcome: goalless }], () => players);

  it('marks a right pick only one in ten made as called it', () => {
    const you = week.find((row) => row.playerName === 'You');
    expect(you).toMatchObject({ points: pricesFor(fixture)('1x2', 'D').points, right: 1 });
    expect(you?.calledIt).toEqual([
      { fixtureId: 'get-sev', marketKey: '1x2', pickText: 'Result: Draw', share: 0.1 },
    ]);
  });

  it('needs five pickers on the market before a pick can count as called it', () => {
    const few = scoreWeek([{ fixture, outcome: goalless }], () => players.slice(5));
    expect(few.find((row) => row.playerName === 'You')?.calledIt).toEqual([]);
  });

  it('never marks a wrong pick', () => {
    expect(week.find((row) => row.playerName === 'fan0')?.calledIt).toEqual([]);
  });
});

describe('rankDivision', () => {
  it('ranks on points plus ten per called-it pick', () => {
    const rows = rankDivision([score('Ada', 5), score('You', 2, 1, 2), score('Tobi', 4)], 3);
    expect(rows.map((row) => [row.rank, row.playerName, row.total])).toEqual([
      [1, 'You', 22],
      [2, 'Ada', 5],
      [3, 'Tobi', 4],
    ]);
  });

  it('puts the top three up and the bottom three down', () => {
    const rows = rankDivision(
      Array.from({ length: 20 }, (_, index) => score(`p${String(index).padStart(2, '0')}`, 20 - index)),
      3,
    );
    expect(rows.map((row) => row.zone)).toEqual([
      ...Array<string>(3).fill('promotion'),
      ...Array<string>(14).fill('safe'),
      ...Array<string>(3).fill('relegation'),
    ]);
  });
});

describe('a division before anyone scores', () => {
  it('puts nobody in a zone', () => {
    const rows = rankDivision(
      Array.from({ length: 20 }, (_, index) => score(`p${index}`, 0)),
      3,
    );
    expect(rows.every((row) => row.zone === 'safe')).toBe(true);
  });
});

describe('zones at the ends of the ladder', () => {
  it('has no promotion from the top tier or relegation from the bottom', () => {
    expect(zoneFor(1, 20, 5)).toBe('safe');
    expect(zoneFor(20, 20, 1)).toBe('safe');
  });

  it('keeps a small division from relegating its own top three', () => {
    expect(zoneFor(2, 4, 3)).toBe('promotion');
    expect(zoneFor(4, 4, 3)).toBe('relegation');
    expect(zoneFor(3, 4, 3)).toBe('promotion');
  });

  it('moves a tier at most one step, and never off the ladder', () => {
    expect(tierAfter(3, 'promotion')).toBe(4);
    expect(tierAfter(3, 'relegation')).toBe(2);
    expect(tierAfter(5, 'promotion')).toBe(5);
    expect(tierAfter(1, 'relegation')).toBe(1);
  });
});

describe('calledItStreak', () => {
  it('counts right picks in a row, skipping voids', () => {
    expect(calledItStreak([true, true, false, true, null, true, true])).toEqual({ current: 3, best: 3 });
    expect(calledItStreak([true, true, true, false])).toEqual({ current: 0, best: 3 });
    expect(calledItStreak([])).toEqual({ current: 0, best: 0 });
  });
});

describe('divisionWeek', () => {
  it('runs Monday to Monday in Lagos', () => {
    // Wednesday 2 December 2026, 10:00 UTC.
    expect(divisionWeek(new Date('2026-12-02T10:00:00Z'), 'Africa/Lagos')).toEqual({
      start: '2026-11-30',
      endsAt: '2026-12-06T23:00:00.000Z',
    });
  });

  it('puts Sunday night in the week that is ending', () => {
    // 23:30 UTC on Sunday is 00:30 Monday in Lagos: the new week.
    expect(divisionWeek(new Date('2026-12-06T23:30:00Z'), 'Africa/Lagos').start).toBe('2026-12-07');
    expect(divisionWeek(new Date('2026-12-06T22:30:00Z'), 'Africa/Lagos').start).toBe('2026-11-30');
  });
});

describe('pairOpponents', () => {
  it('pairs everyone with exactly one opponent, both ways', () => {
    const names = ['ada', 'tobi', 'kemi', 'jide', 'uche', 'sola'];
    const pairs = pairOpponents(names, '2026-11-30');
    for (const name of names) {
      const opponent = pairs.get(name);
      expect(opponent).toBeTruthy();
      expect(opponent).not.toBe(name);
      expect(pairs.get(opponent ?? '')).toBe(name);
    }
  });

  it('leaves one player without an opponent when the count is odd', () => {
    const pairs = pairOpponents(['ada', 'tobi', 'kemi'], '2026-11-30');
    expect([...pairs.values()].filter((opponent) => opponent === null)).toHaveLength(1);
  });

  it('keeps pairs for the week and reshuffles the next', () => {
    const names = Array.from({ length: 20 }, (_, index) => `p${index}`);
    expect(pairOpponents(names, '2026-11-30')).toEqual(pairOpponents(names, '2026-11-30'));
    expect(pairOpponents(names, '2026-11-30')).not.toEqual(pairOpponents(names, '2026-12-07'));
  });
});

describe('headToHeadState', () => {
  it('compares weekly totals', () => {
    expect(headToHeadState(7, 4)).toBe('leading');
    expect(headToHeadState(4, 4)).toBe('level');
    expect(headToHeadState(2, 4)).toBe('trailing');
  });
});
