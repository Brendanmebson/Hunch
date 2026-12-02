import type { FixtureStats, FormMatch, HeadToHeadMeeting, StandingRow } from '@hunch/types';
import type { ApiFixtureItem, ApiStanding } from './api-types';
import { DEFAULT_RATES, type ExpectedGoals } from './map-fixture';

/** Rows shown around the two clubs in the table preview. */
const TABLE_CONTEXT_ROWS = 2;

const shortDate = (iso: string, timeZone: string): string =>
  new Intl.DateTimeFormat('en-GB', { timeZone, day: 'numeric', month: 'short' }).format(new Date(iso));

const monthYear = (iso: string, timeZone: string): string =>
  new Intl.DateTimeFormat('en-GB', { timeZone, month: 'short', year: 'numeric' }).format(new Date(iso));

const played = (item: ApiFixtureItem): boolean => item.goals.home !== null && item.goals.away !== null;

/** A club's recent results, newest first, from its point of view. */
export const toForm = (teamId: number, items: readonly ApiFixtureItem[], timeZone: string): FormMatch[] =>
  items.filter(played).map((item) => {
    const isHome = item.teams.home.id === teamId;
    const goalsFor = (isHome ? item.goals.home : item.goals.away) ?? 0;
    const goalsAgainst = (isHome ? item.goals.away : item.goals.home) ?? 0;
    return {
      date: shortDate(item.fixture.date, timeZone),
      opponent: isHome ? item.teams.away.name : item.teams.home.name,
      isHome,
      goalsFor,
      goalsAgainst,
      result: goalsFor > goalsAgainst ? 'W' : goalsFor < goalsAgainst ? 'L' : 'D',
    };
  });

export const toHeadToHead = (items: readonly ApiFixtureItem[], timeZone: string): HeadToHeadMeeting[] =>
  items
    .filter(played)
    .toSorted((a, b) => b.fixture.date.localeCompare(a.fixture.date))
    .map((item) => ({
      date: monthYear(item.fixture.date, timeZone),
      home: item.teams.home.name,
      away: item.teams.away.name,
      homeGoals: item.goals.home ?? 0,
      awayGoals: item.goals.away ?? 0,
    }));

const toRow = (standing: ApiStanding): StandingRow => ({
  position: standing.rank,
  club: standing.team.name,
  played: standing.all.played,
  won: standing.all.win,
  drawn: standing.all.draw,
  lost: standing.all.lose,
  goalDifference: standing.goalsDiff,
  points: standing.points,
});

/** The two clubs and the rows either side of them, as the stats tab shows part of the league. */
export const toTablePreview = (
  standings: readonly ApiStanding[],
  homeId: number,
  awayId: number,
): FixtureStats['table'] => {
  const indexes = standings
    .map((standing, index) => (standing.team.id === homeId || standing.team.id === awayId ? index : -1))
    .filter((index) => index >= 0);
  if (!indexes.length) return null;
  const keep = new Set<number>();
  for (const index of indexes) {
    for (let offset = -TABLE_CONTEXT_ROWS; offset <= TABLE_CONTEXT_ROWS; offset++) keep.add(index + offset);
  }
  const rows = standings.filter((_, index) => keep.has(index)).map(toRow);
  return { rows, leagueSize: standings.length };
};

const perGame = (total: number, games: number): number | null => (games > 0 ? total / games : null);

/**
 * Expected goals for a match from the league table: the home side's home scoring
 * rate averaged with the away side's away conceding rate, and the other way round.
 * Falls back to defaults early in a season or when either club isn't in the table.
 */
export const expectedGoals = (
  standings: readonly ApiStanding[] | null,
  homeId: number,
  awayId: number,
): ExpectedGoals => {
  const home = standings?.find((standing) => standing.team.id === homeId)?.home;
  const away = standings?.find((standing) => standing.team.id === awayId)?.away;
  if (!home || !away) return DEFAULT_RATES;
  const homeFor = perGame(home.goals.for, home.played);
  const homeAgainst = perGame(home.goals.against, home.played);
  const awayFor = perGame(away.goals.for, away.played);
  const awayAgainst = perGame(away.goals.against, away.played);
  if (homeFor === null || homeAgainst === null || awayFor === null || awayAgainst === null)
    return DEFAULT_RATES;
  const round = (value: number) => Math.round(Math.max(0.3, value) * 10) / 10;
  return { home: round((homeFor + awayAgainst) / 2), away: round((awayFor + homeAgainst) / 2) };
};
