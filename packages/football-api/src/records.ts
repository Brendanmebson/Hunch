import type { ApiFixtureItem, ApiSquad, ApiStandingsItem, ApiTeamInfo, ApiTeamRef } from './api-types';
import type { FootballClient } from './client';
import { teamColour } from './colours';
import { hunchLeagueOf } from './leagues';

/**
 * Everything the data provider sends about clubs, players and tables is saved to
 * the teams, players, standings and team_leagues tables as it arrives. Answers
 * served from the cache aren't downloads, so they aren't saved again.
 */

export type FootballProvider = 'api-football' | 'football-data';

/** Teams are keyed by name, so ids match the seed data and the fixtures already saved. */
export const toHunchTeamId = (name: string): string =>
  name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

/** API-Football names a season by the year it starts; European seasons start in July. */
export const currentSeason = (now: Date): number =>
  now.getUTCMonth() >= 6 ? now.getUTCFullYear() : now.getUTCFullYear() - 1;

type Row = Readonly<Record<string, string | number | boolean | null>>;

/** Rows for each table, in the column names of supabase/migrations. */
export type FootballRows = {
  /** Name, crest and provider id, from any answer that mentions a club. */
  readonly teams: readonly Row[];
  /** The full club record from /teams: code, country, founded, ground. */
  readonly teamDetails: readonly Row[];
  readonly teamLeagues: readonly Row[];
  readonly players: readonly Row[];
  readonly standings: readonly Row[];
};

const NO_ROWS: FootballRows = { teams: [], teamDetails: [], teamLeagues: [], players: [], standings: [] };

type Stamp = { readonly provider: FootballProvider; readonly at: string };

const teamRow = (team: ApiTeamRef, { provider, at }: Stamp): Row => ({
  id: toHunchTeamId(team.name),
  name: team.name,
  colour: teamColour(team.id, team.name),
  crest_url: team.logo || null,
  provider,
  provider_id: team.id,
  updated_at: at,
});

/** Clubs playing in Hunch's competitions. Friendlies and lower leagues are left out. */
export const rowsFromFixtures = (items: readonly ApiFixtureItem[], stamp: Stamp): FootballRows => ({
  ...NO_ROWS,
  teams: items
    .filter((item) => hunchLeagueOf(item.league.id))
    .flatMap((item) => [teamRow(item.teams.home, stamp), teamRow(item.teams.away, stamp)]),
});

export const rowsFromSquad = (squad: ApiSquad | null, stamp: Stamp): FootballRows => {
  if (!squad) return NO_ROWS;
  const teamId = toHunchTeamId(squad.team.name);
  return {
    ...NO_ROWS,
    teams: [teamRow(squad.team, stamp)],
    players: squad.players.map((player) => ({
      id: String(player.id),
      team_id: teamId,
      name: player.name,
      shirt: player.number === null ? null : String(player.number),
      position: player.position,
      photo_url: player.photo || null,
      updated_at: stamp.at,
    })),
  };
};

export const rowsFromStandings = (
  item: ApiStandingsItem | null,
  season: number,
  stamp: Stamp,
): FootballRows => {
  const league = item ? hunchLeagueOf(item.league.id) : undefined;
  if (!item || !league) return NO_ROWS;
  // Cups have a table per group; every group's clubs are saved.
  const groups = item.league.standings;
  return {
    ...NO_ROWS,
    teams: groups.flat().map((standing) => teamRow(standing.team, stamp)),
    teamLeagues: groups.flat().map((standing) => ({
      team_id: toHunchTeamId(standing.team.name),
      league: league.name,
      season: String(season),
    })),
    standings: groups.flatMap((group) =>
      group.map((standing) => ({
        league: league.name,
        season: String(season),
        team_id: toHunchTeamId(standing.team.name),
        position: standing.rank,
        played: standing.all.played,
        won: standing.all.win,
        drawn: standing.all.draw,
        lost: standing.all.lose,
        goal_difference: standing.goalsDiff,
        points: standing.points,
        league_size: group.length,
        updated_at: stamp.at,
      })),
    ),
  };
};

export const rowsFromTeams = (
  infos: readonly ApiTeamInfo[],
  leagueId: number,
  season: number,
  stamp: Stamp,
): FootballRows => {
  const league = hunchLeagueOf(leagueId);
  if (!league) return NO_ROWS;
  return {
    ...NO_ROWS,
    teamDetails: infos.map(({ team, venue }) => ({
      ...teamRow(team, stamp),
      code: team.code,
      country: team.country,
      founded: team.founded,
      venue_name: venue.name,
      venue_city: venue.city,
      venue_capacity: venue.capacity,
    })),
    teamLeagues: infos.map(({ team }) => ({
      team_id: toHunchTeamId(team.name),
      league: league.name,
      season: String(season),
    })),
  };
};

/** Writes rows to a table, updating rows whose `onConflict` columns already exist. */
export type FootballDatabase = {
  readonly upsert: (table: string, rows: readonly Row[], onConflict: string) => Promise<void>;
};

/** Postgres refuses an upsert that touches the same row twice, so keep the last of each. */
const uniqueBy = (rows: readonly Row[], columns: readonly string[]): readonly Row[] => [
  ...new Map(rows.map((row) => [columns.map((column) => row[column]).join('\u0000'), row])).values(),
];

const write = (database: FootballDatabase, table: string, rows: readonly Row[], key: readonly string[]) =>
  rows.length ? database.upsert(table, uniqueBy(rows, key), key.join(',')) : Promise.resolve();

/**
 * Saves rows in an order the foreign keys accept: clubs first, then what points at them.
 * Short club rows and full ones go separately, so a short row never blanks a full one's details.
 */
export const createFootballSaver =
  (database: FootballDatabase) =>
  async (rows: FootballRows): Promise<void> => {
    await write(database, 'teams', rows.teams, ['id']);
    await write(database, 'teams', rows.teamDetails, ['id']);
    await Promise.all([
      write(database, 'players', rows.players, ['id']),
      write(database, 'standings', rows.standings, ['league', 'season', 'team_id']),
      write(database, 'team_leagues', rows.teamLeagues, ['team_id', 'league', 'season']),
    ]);
  };

export type RecordingOptions = {
  readonly provider: FootballProvider;
  readonly save: (rows: FootballRows) => Promise<void>;
  /** A failed save is reported here and never fails the request that fetched the data. */
  readonly onError?: (error: unknown) => void;
  readonly now?: () => Date;
};

/** The same client, saving what each answer says about clubs, players and tables before returning it. */
export const withRecording = (
  client: FootballClient,
  { provider, save, onError = () => undefined, now = () => new Date() }: RecordingOptions,
): FootballClient => {
  const stamp = (): Stamp => ({ provider, at: now().toISOString() });
  const record = async <T>(result: T, toRows: (value: T, at: Stamp) => FootballRows): Promise<T> => {
    try {
      await save(toRows(result, stamp()));
    } catch (error) {
      onError(error);
    }
    return result;
  };

  return {
    // Names and goals only: nothing here to save.
    topScorers: client.topScorers,
    competitionFixtures: client.competitionFixtures,
    fixturesOnDate: async (date, timezone) =>
      record(await client.fixturesOnDate(date, timezone), rowsFromFixtures),
    fixtureById: async (id, timezone) =>
      record(await client.fixtureById(id, timezone), (item, at) => rowsFromFixtures(item ? [item] : [], at)),
    lastFixtures: async (teamId, count, timezone) =>
      record(await client.lastFixtures(teamId, count, timezone), rowsFromFixtures),
    headToHead: async (fixtureId, homeId, awayId, count, timezone) =>
      record(await client.headToHead(fixtureId, homeId, awayId, count, timezone), rowsFromFixtures),
    squad: async (teamId) => record(await client.squad(teamId), rowsFromSquad),
    standings: async (leagueId, season) =>
      record(await client.standings(leagueId, season), (item, at) => rowsFromStandings(item, season, at)),
    finishedFixtures: async (leagueId, season, timezone) =>
      record(await client.finishedFixtures(leagueId, season, timezone), rowsFromFixtures),
    teams: async (leagueId, season) =>
      record(await client.teams(leagueId, season), (infos, at) => rowsFromTeams(infos, leagueId, season, at)),
  };
};
