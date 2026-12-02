import type { FormResult, LeagueNumbers, LeagueTable } from '@hunch/types';
import type { ApiFixtureItem, ApiStanding } from './api-types';

const FORM_LENGTH = 5;

type Result = {
  readonly date: string;
  readonly home: number;
  readonly away: number;
  readonly homeGoals: number;
  readonly awayGoals: number;
};

/** Full-time scores of finished matches, oldest first. Matches without a score are skipped. */
const resultsOf = (finished: readonly ApiFixtureItem[]): Result[] =>
  finished
    .flatMap((item): Result[] => {
      const { home, away } = item.score.fulltime.home === null ? item.goals : item.score.fulltime;
      if (home === null || away === null) return [];
      return [
        {
          date: item.fixture.date,
          home: item.teams.home.id,
          away: item.teams.away.id,
          homeGoals: home,
          awayGoals: away,
        },
      ];
    })
    .toSorted((a, b) => Date.parse(a.date) - Date.parse(b.date));

const resultFor = (teamId: number, match: Result): FormResult => {
  const scored = match.home === teamId ? match.homeGoals : match.awayGoals;
  const conceded = match.home === teamId ? match.awayGoals : match.homeGoals;
  return scored > conceded ? 'W' : scored < conceded ? 'L' : 'D';
};

/** A club's last five results, oldest first. */
export const formOf = (teamId: number, results: readonly Result[]): FormResult[] =>
  results
    .filter((match) => match.home === teamId || match.away === teamId)
    .slice(-FORM_LENGTH)
    .map((match) => resultFor(teamId, match));

const share = (count: number, total: number) => (total ? count / total : 0);

export const leagueNumbers = (results: readonly Result[]): LeagueNumbers | null => {
  const matches = results.length;
  if (!matches) return null;
  const count = (test: (match: Result) => boolean) => results.filter(test).length;
  return {
    matches,
    goalsPerMatch: results.reduce((sum, match) => sum + match.homeGoals + match.awayGoals, 0) / matches,
    homeWinShare: share(
      count((match) => match.homeGoals > match.awayGoals),
      matches,
    ),
    drawShare: share(
      count((match) => match.homeGoals === match.awayGoals),
      matches,
    ),
    awayWinShare: share(
      count((match) => match.homeGoals < match.awayGoals),
      matches,
    ),
    bothScoredShare: share(
      count((match) => match.homeGoals > 0 && match.awayGoals > 0),
      matches,
    ),
    over25Share: share(
      count((match) => match.homeGoals + match.awayGoals > 2),
      matches,
    ),
  };
};

/** A real league's table with each club's form, and how the season's matches have gone. */
export const toLeagueTable = (
  leagueId: number,
  league: string,
  season: number,
  standings: readonly ApiStanding[],
  finished: readonly ApiFixtureItem[],
): LeagueTable => {
  const results = resultsOf(finished);
  return {
    leagueId,
    league,
    season,
    rows: standings.map((standing) => ({
      position: standing.rank,
      club: standing.team.name,
      crestUrl: standing.team.logo || null,
      played: standing.all.played,
      won: standing.all.win,
      drawn: standing.all.draw,
      lost: standing.all.lose,
      goalsFor: standing.all.goals.for,
      goalsAgainst: standing.all.goals.against,
      goalDifference: standing.goalsDiff,
      points: standing.points,
      form: formOf(standing.team.id, results),
    })),
    numbers: leagueNumbers(results),
  };
};
