import { describe, expect, it } from 'vitest';
import type { ApiStanding } from '../src/api-types';
import { seasonResultFrom } from '../src/season-results';

/** The Bundesliga as football-data.org spells it, in finishing order. */
const PROVIDER = ['Bayern', 'Dortmund', 'Frankfurt', 'Bremen', "M'gladbach", 'HSV'];
const CLUBS = ['Bayern', 'Dortmund', 'Eintracht Frankfurt', 'Werder Bremen', 'Gladbach', 'Hamburg'];

const record = { win: 0, draw: 0, lose: 0, goals: { for: 0, against: 0 } };
const table = (names: readonly string[], played: number): ApiStanding[] =>
  names.map((name, index) => ({
    rank: index + 1,
    team: { id: index, name, logo: '' },
    points: 0,
    goalsDiff: 0,
    all: { ...record, played },
    home: { ...record, played: 0 },
    away: { ...record, played: 0 },
  }));

const input = {
  clubs: CLUBS,
  relegationPlaces: 2,
  standings: table(PROVIDER, 10),
  scorers: [
    { name: 'Luis Diaz', goals: 20 },
    { name: 'Harry Kane', goals: 20 },
    { name: 'Someone Else', goals: 12 },
  ],
  contenders: ['Harry Kane', 'Luis Díaz'],
};

describe('season results', () => {
  it('reads the winner, top four, relegated and joint top scorers', () => {
    expect(seasonResultFrom(input)).toEqual({
      status: 'finished',
      result: {
        winner: 'Bayern',
        topFour: ['Bayern', 'Dortmund', 'Eintracht Frankfurt', 'Werder Bremen'],
        relegated: ['Gladbach', 'Hamburg'],
        goldenBoot: ['Luis Díaz', 'Harry Kane'],
      },
    });
  });

  it('waits for the last match', () => {
    expect(seasonResultFrom({ ...input, standings: table(PROVIDER, 9) }).status).toBe('unfinished');
  });

  it('settles nothing when a club isn’t recognised', () => {
    const standings = table(['FC Nowhere', ...PROVIDER.slice(1)], 10);
    expect(seasonResultFrom({ ...input, standings })).toEqual({
      status: 'unknown_club',
      clubs: ['FC Nowhere'],
    });
  });
});
