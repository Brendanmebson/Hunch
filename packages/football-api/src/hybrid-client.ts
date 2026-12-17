import type { ApiFixtureDetail, ApiFixtureItem, ApiSquad, ApiStandingsItem, ApiTeamInfo, ApiTeamRef } from './api-types';
import type { FootballClient } from './client';
import { FOOTBALL_DATA_LEAGUE_IDS } from './football-data';
import { HUNCH_LEAGUES } from './leagues';

/**
 * Both providers number fixtures and clubs from their own sequences, so ids from
 * the secondary provider are shifted by this much to stay apart from the primary's.
 * Anything at or above it is routed back to the secondary, unshifted.
 */
export const SECONDARY_OFFSET = 1_000_000_000;

const isSecondaryId = (id: number): boolean => id >= SECONDARY_OFFSET;
const unshift = (id: number): number => id - SECONDARY_OFFSET;

const PRIMARY_LEAGUES: ReadonlySet<number> = new Set(FOOTBALL_DATA_LEAGUE_IDS);
const SECONDARY_LEAGUES: ReadonlySet<number> = new Set(
  Object.keys(HUNCH_LEAGUES)
    .map(Number)
    .filter((id) => !PRIMARY_LEAGUES.has(id)),
);

const shiftTeam = <T extends ApiTeamRef>(team: T): T => ({ ...team, id: team.id + SECONDARY_OFFSET });

const shiftItem = <T extends ApiFixtureItem>(item: T): T => ({
  ...item,
  fixture: { ...item.fixture, id: item.fixture.id + SECONDARY_OFFSET },
  teams: { home: shiftTeam(item.teams.home), away: shiftTeam(item.teams.away) },
});

const shiftItems = (items: readonly ApiFixtureItem[]) => items.map(shiftItem);

/** A fixture's events and statistics name their team by id too, so they move with the teams. */
const shiftDetail = (detail: ApiFixtureDetail): ApiFixtureDetail => ({
  ...shiftItem(detail),
  ...(detail.events
    ? { events: detail.events.map((event) => ({ ...event, team: { id: event.team.id + SECONDARY_OFFSET } })) }
    : {}),
  ...(detail.statistics ? { statistics: detail.statistics.map((entry) => ({ ...entry, team: { id: entry.team.id + SECONDARY_OFFSET } })) } : {}),
});

/**
 * One client over two providers: `primary` serves the competitions it covers, and
 * `secondary` serves the rest (cups and internationals its plan lacks). The
 * secondary is best-effort for the day's list, so its outage or quota never empties Today.
 */
export const createHybridClient = (primary: FootballClient, secondary: FootballClient): FootballClient => {
  const secondaryLeague = (leagueId: number) => SECONDARY_LEAGUES.has(leagueId);

  return {
    fixturesOnDate: async (date, timezone) => {
      const [main, extra] = await Promise.all([
        primary.fixturesOnDate(date, timezone),
        secondary
          .fixturesOnDate(date, timezone)
          .then((items) => shiftItems(items.filter((item) => secondaryLeague(item.league.id))))
          .catch((): readonly ApiFixtureItem[] => []),
      ]);
      return [...main, ...extra];
    },

    fixtureById: async (id, timezone): Promise<ApiFixtureDetail | null> => {
      if (!isSecondaryId(id)) return primary.fixtureById(id, timezone);
      const detail = await secondary.fixtureById(unshift(id), timezone);
      return detail ? shiftDetail(detail) : null;
    },

    lastFixtures: async (teamId, count, timezone) =>
      isSecondaryId(teamId)
        ? shiftItems(await secondary.lastFixtures(unshift(teamId), count, timezone))
        : primary.lastFixtures(teamId, count, timezone),

    headToHead: async (fixtureId, homeId, awayId, count, timezone) =>
      isSecondaryId(homeId) && isSecondaryId(awayId)
        ? shiftItems(
            await secondary.headToHead(unshift(fixtureId), unshift(homeId), unshift(awayId), count, timezone),
          )
        : primary.headToHead(fixtureId, homeId, awayId, count, timezone),

    squad: async (teamId): Promise<ApiSquad | null> => {
      if (!isSecondaryId(teamId)) return primary.squad(teamId);
      const squad = await secondary.squad(unshift(teamId));
      return squad ? { ...squad, team: shiftTeam(squad.team) } : null;
    },

    standings: async (leagueId, season): Promise<ApiStandingsItem | null> => {
      if (!secondaryLeague(leagueId)) return primary.standings(leagueId, season);
      const table = await secondary.standings(leagueId, season);
      if (!table) return null;
      return {
        league: {
          ...table.league,
          standings: table.league.standings.map((group) =>
            group.map((row) => ({ ...row, team: shiftTeam(row.team) })),
          ),
        },
      };
    },

    finishedFixtures: async (leagueId, season, timezone) =>
      secondaryLeague(leagueId)
        ? shiftItems(await secondary.finishedFixtures(leagueId, season, timezone))
        : primary.finishedFixtures(leagueId, season, timezone),

    competitionFixtures: async (leagueId, season, timezone) =>
      secondaryLeague(leagueId)
        ? shiftItems(await secondary.competitionFixtures(leagueId, season, timezone))
        : primary.competitionFixtures(leagueId, season, timezone),

    topScorers: (leagueId, season) =>
      secondaryLeague(leagueId) ? secondary.topScorers(leagueId, season) : primary.topScorers(leagueId, season),

    teams: async (leagueId, season): Promise<readonly ApiTeamInfo[]> =>
      secondaryLeague(leagueId)
        ? (await secondary.teams(leagueId, season)).map((info) => ({ ...info, team: shiftTeam(info.team) }))
        : primary.teams(leagueId, season),
  };
};
