import { describe, expect, it } from 'vitest';
import { buildTable, isRulePoints } from '../src';

const fixture = {
  id: 'f',
  isCup: false,
  home: { name: 'A', colour: '#000000' },
  away: { name: 'B', colour: '#ffffff' },
};
const outcome = { h1: 1, a1: 0, h2: 0, a2: 0 };
const picks = () => [{ playerName: 'Ada', picks: { '1x2': 'H' } }];

describe('custom group scoring', () => {
  it('rejects points outside 0 to 10 and fractions', () => {
    expect([0, 10, 11, -1, 1.5, '3'].map(isRulePoints)).toEqual([true, true, false, false, false, false]);
  });

  it('uses the group points for a listed market type and the standard ones otherwise', () => {
    const points = (rules: Parameters<typeof buildTable>[2]) =>
      buildTable([{ fixture, outcome }], picks, rules)[0]?.points;
    expect(points({})).toBe(1);
    expect(points({ Result: 5 })).toBe(5);
    expect(points({ Result: 0 })).toBe(0);
    expect(points({ Score: 9 })).toBe(1);
  });
});
