import { nextSpreadTier, spreadMultiplier } from '@hunch/markets';
import { describe, expect, it } from 'vitest';
import { weekLoads, weekPoints } from '../src';

// 2026-12-14 is a Monday; Lagos is UTC+1.
const MON = '2026-12-14T15:00:00Z';
const SAT = '2026-12-19T15:00:00Z';
const NEXT_MON = '2026-12-21T15:00:00Z';

describe('spread bonus', () => {
  it('grows with the number of different matches and tops out at 10', () => {
    expect([3, 4, 5, 6, 7, 8, 10, 14].map(spreadMultiplier)).toEqual([1, 1.1, 1.25, 1.4, 1.4, 1.6, 2, 2]);
  });

  it('names the next tier up', () => {
    expect(nextSpreadTier(1)?.matches).toBe(3);
    expect(nextSpreadTier(5)).toEqual({ matches: 6, multiplier: 1.4 });
    expect(nextSpreadTier(10)).toBeNull();
  });

  it('pays the bonus on a winning week only', () => {
    expect(weekPoints(100, 10)).toBe(200);
    expect(weekPoints(100, 3)).toBe(100);
    expect(weekPoints(-40, 10)).toBe(0);
  });

  it('rewards spreading over piling on one match', () => {
    // The same 60 points: 3 matches vs 8 matches.
    expect(weekPoints(60, 8)).toBeGreaterThan(weekPoints(60, 3));
  });
});

describe('weekLoads', () => {
  const kickoffs = { a: MON, b: SAT, c: SAT, d: NEXT_MON };

  it('counts picks and different matches per week, ignoring the Banker key', () => {
    const loads = weekLoads(kickoffs, {
      a: { '1x2': 'H', banker: '1x2', btts: 'Y' },
      b: { '1x2': 'A' },
      c: {},
      d: { '1x2': 'D' },
    });
    expect(loads).toMatchObject([
      { week: '2026-12-14', picks: 3, matches: 2, isOverLimit: false, isTooNarrow: true },
      { week: '2026-12-21', picks: 1, matches: 1, isTooNarrow: true },
    ]);
  });

  it('flags a week over 30 picks and one with enough matches', () => {
    const many = Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`m${i}`, MON]));
    const picks = Object.fromEntries(
      Object.keys(many).map((id) => [id, { a: '1', b: '1', c: '1', d: '1', e: '1', f: '1' }]),
    );
    expect(weekLoads(many, picks)[0]).toMatchObject({
      picks: 36,
      matches: 6,
      isOverLimit: true,
      isTooNarrow: false,
    });
  });
});
