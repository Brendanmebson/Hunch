import { pricesFor } from '@hunch/markets';
import { describe, expect, it } from 'vitest';
import { buildTable, isRulePoints } from '../src';

const fixture = {
  id: 'f',
  isCup: false,
  homeRate: 1.4,
  awayRate: 1.1,
  home: { name: 'A', colour: '#000000' },
  away: { name: 'B', colour: '#ffffff' },
};
const outcome = { h1: 1, a1: 0, h2: 0, a2: 0 };

describe('custom group scoring', () => {
  it('rejects weightings outside 0 to 3 and fractions', () => {
    expect([0, 3, 4, -1, 1.5, '3'].map(isRulePoints)).toEqual([true, true, false, false, false, false]);
  });

  it('counts a listed market type that many times, win or lose, and the others once', () => {
    const points = (rules: Parameters<typeof buildTable>[2], option = 'H') =>
      buildTable([{ fixture, outcome }], () => [{ playerName: 'Ada', picks: { '1x2': option } }], rules)[0]
        ?.points;
    const win = pricesFor(fixture)('1x2', 'H').points;
    expect(points({})).toBe(win);
    expect(points({ Result: 3 })).toBe(win * 3);
    expect(points({ Result: 0 })).toBe(0);
    expect(points({ Score: 3 })).toBe(win);
  });

  it('never takes a week below zero, but a bad week does not eat a good one', () => {
    const lose = () => [{ playerName: 'Ada', picks: { '1x2': 'A' } }];
    const match = (kickoffAt: string) => ({ fixture: { ...fixture, id: kickoffAt, kickoffAt }, outcome });
    const thisWeek = match('2026-12-07T15:00:00Z');
    const lastWeek = match('2026-11-30T15:00:00Z');
    const win = pricesFor(fixture)('1x2', 'H').points;
    expect(buildTable([thisWeek], lose)[0]?.points).toBe(0);
    const mixed = (fixtureId: string) =>
      fixtureId === lastWeek.fixture.id ? [{ playerName: 'Ada', picks: { '1x2': 'H' } }] : lose();
    expect(buildTable([lastWeek, thisWeek], mixed)[0]?.points).toBe(win);
  });
});
