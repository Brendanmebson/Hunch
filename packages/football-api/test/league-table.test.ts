import { describe, expect, it } from 'vitest';
import type { ApiFixtureItem, ApiStanding } from '../src/api-types';
import { toLeagueTable } from '../src';

const NONE = { home: null, away: null };
const team = (id: number, name: string) => ({ id, name, logo: `https://crests/${id}.png` });
const ARS = team(57, 'Arsenal');
const CHE = team(61, 'Chelsea');

const match = (
  day: number,
  home: typeof ARS,
  away: typeof ARS,
  homeGoals: number,
  awayGoals: number,
): ApiFixtureItem => ({
  fixture: {
    id: day,
    date: `2026-11-${String(day).padStart(2, '0')}T15:00:00Z`,
    status: { short: 'FT', elapsed: 90 },
  },
  league: { id: 39, name: 'Premier League', season: 2026 },
  teams: { home: { ...home, winner: null }, away: { ...away, winner: null } },
  goals: { home: homeGoals, away: awayGoals },
  score: { halftime: NONE, fulltime: { home: homeGoals, away: awayGoals }, extratime: NONE, penalty: NONE },
});

const record = (
  played: number,
  win: number,
  draw: number,
  lose: number,
  scored: number,
  conceded: number,
) => ({
  played,
  win,
  draw,
  lose,
  goals: { for: scored, against: conceded },
});
const standing = (rank: number, club: typeof ARS, points: number): ApiStanding => ({
  rank,
  team: club,
  points,
  goalsDiff: 2,
  all: record(6, 4, 1, 1, 9, 7),
  home: record(3, 2, 1, 0, 5, 2),
  away: record(3, 2, 0, 1, 4, 5),
});

// Arsenal, oldest first: W D L W W W (the first W drops out of the last five).
const finished = [
  match(5, ARS, CHE, 2, 0),
  match(3, ARS, CHE, 1, 1),
  match(8, CHE, ARS, 3, 1),
  match(12, ARS, CHE, 2, 1),
  match(15, CHE, ARS, 0, 2),
  match(20, ARS, CHE, 1, 0),
];

describe('toLeagueTable', () => {
  const table = toLeagueTable(
    39,
    'Premier League',
    2026,
    [standing(1, ARS, 13), standing(2, CHE, 4)],
    finished,
  );

  it('gives each club its last five results, oldest first', () => {
    expect(table.rows[0]?.form).toEqual(['W', 'L', 'W', 'W', 'W']);
    expect(table.rows[1]?.form).toEqual(['L', 'W', 'L', 'L', 'L']);
  });

  it('keeps the table as the provider ranked it', () => {
    expect(table.rows.map((row) => [row.position, row.club, row.points, row.goalsFor])).toEqual([
      [1, 'Arsenal', 13, 9],
      [2, 'Chelsea', 4, 9],
    ]);
  });

  it('works out the league numbers from finished matches', () => {
    expect(table.numbers).toEqual({
      matches: 6,
      goalsPerMatch: 14 / 6,
      homeWinShare: 4 / 6,
      drawShare: 1 / 6,
      awayWinShare: 1 / 6,
      bothScoredShare: 3 / 6,
      over25Share: 2 / 6,
    });
  });

  it('has no numbers before a ball is kicked', () => {
    expect(toLeagueTable(39, 'Premier League', 2026, [], []).numbers).toBeNull();
  });
});
