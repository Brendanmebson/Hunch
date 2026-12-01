import type { Fixture } from '@hunch/types';
import { describe, expect, it } from 'vitest';
import { shareLines } from './share-lines';

const fixture = (id: string, home: string, away: string): Fixture => ({
  id,
  league: 'Premier League',
  kickoffAt: '2026-11-29T17:30:00+01:00',
  home: { name: home, colour: '#c8102e' },
  away: { name: away, colour: '#6cabdd' },
  homeRate: 1.8,
  awayRate: 1.6,
  isCup: false,
  status: { kind: 'scheduled' },
});

describe('shareLines', () => {
  const liverpool = fixture('liv-mci', 'Liverpool', 'Man City');
  const brighton = fixture('bri-ful', 'Brighton', 'Fulham');

  it('lists saved matches first, names three picks a match (draft first) and counts the rest', () => {
    const lines = shareLines(
      [liverpool, brighton],
      { 'bri-ful': { btts: 'Y' } },
      { 'liv-mci': { '1x2': 'H', cs: '2-1', btts: 'Y', 'ou2.5': 'O' } },
    );
    expect(lines).toEqual([
      'Brighton v Fulham: GG, both score',
      'Liverpool v Man City: Liverpool, 2–1, GG, both score +1',
    ]);
  });

  it('leaves out matches with no picks, closed matches and picks it cannot name', () => {
    expect(shareLines([liverpool], {}, {})).toEqual([]);
    expect(shareLines([], { 'liv-mci': { '1x2': 'H' } }, {})).toEqual([]);
    expect(shareLines([liverpool], { 'liv-mci': { gone: 'X' } }, {})).toEqual([]);
  });
});
