import type {
  ApiEnvelope,
  ApiFixtureDetail,
  ApiFixtureItem,
  ApiSquad,
  ApiStandingsItem,
  ApiTeamInfo,
} from './api-types';
import type { ScorerRecord } from './season-results';

const DEFAULT_BASE_URL = 'https://v3.football.api-sports.io';

/** Raised by either provider's client when the provider refuses or fails a request. */
export class ApiFootballError extends Error {
  override readonly name = 'ApiFootballError';
}

/**
 * What the feed needs from a football data provider, in API-Football's shapes.
 * API-Football answers directly; football-data.org goes through an adapter.
 */
export type FootballClient = {
  readonly fixturesOnDate: (date: string, timezone: string) => Promise<readonly ApiFixtureItem[]>;
  readonly fixtureById: (id: number, timezone: string) => Promise<ApiFixtureDetail | null>;
  readonly lastFixtures: (
    teamId: number,
    count: number,
    timezone: string,
  ) => Promise<readonly ApiFixtureItem[]>;
  readonly headToHead: (
    fixtureId: number,
    homeId: number,
    awayId: number,
    count: number,
    timezone: string,
  ) => Promise<readonly ApiFixtureItem[]>;
  readonly squad: (teamId: number) => Promise<ApiSquad | null>;
  readonly standings: (leagueId: number, season: number) => Promise<ApiStandingsItem | null>;
  /** A competition's finished matches this season, for form and league numbers. */
  readonly finishedFixtures: (
    leagueId: number,
    season: number,
    timezone: string,
  ) => Promise<readonly ApiFixtureItem[]>;
  /** Every match of a competition this season, played or not, for a cup's rounds. */
  readonly competitionFixtures: (
    leagueId: number,
    season: number,
    timezone: string,
  ) => Promise<readonly ApiFixtureItem[]>;
  /** A competition's leading goalscorers this season. */
  readonly topScorers: (leagueId: number, season: number) => Promise<readonly ScorerRecord[]>;
  /** Every club in a competition's season, with its ground. */
  readonly teams: (leagueId: number, season: number) => Promise<readonly ApiTeamInfo[]>;
};

export type ApiFootballClientOptions = {
  readonly apiKey: string;
  readonly baseUrl?: string;
  /** Injected for tests. Defaults to the global fetch. */
  readonly fetch?: typeof fetch;
};

type Params = Readonly<Record<string, string | number>>;

const hasErrors = (errors: ApiEnvelope<unknown>['errors']): boolean =>
  Array.isArray(errors) ? errors.length > 0 : Object.keys(errors).length > 0;

const isEnvelope = (body: unknown): body is ApiEnvelope<unknown> =>
  typeof body === 'object' && body !== null && 'response' in body && Array.isArray(body.response);

/** A thin API-Football v3 client. Server only: the key must never reach a browser. */
export const createApiFootballClient = ({
  apiKey,
  baseUrl = DEFAULT_BASE_URL,
  fetch: fetchImpl = fetch,
}: ApiFootballClientOptions): FootballClient => {
  const get = async <T>(path: string, params: Params): Promise<readonly T[]> => {
    const url = new URL(path, baseUrl);
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
    const res = await fetchImpl(url, { headers: { 'x-apisports-key': apiKey } });
    if (!res.ok) throw new ApiFootballError(`API-Football ${path} answered ${res.status}`);
    const body: unknown = await res.json();
    if (!isEnvelope(body)) throw new ApiFootballError(`API-Football ${path} sent an unexpected body`);
    if (hasErrors(body.errors)) {
      throw new ApiFootballError(`API-Football ${path}: ${JSON.stringify(body.errors)}`);
    }
    // The envelope is checked; the items are trusted to match the documented shape.
    return body.response as readonly T[];
  };

  return {
    /** Every fixture on a calendar date, with times in `timezone`. */
    fixturesOnDate: (date: string, timezone: string) => get<ApiFixtureItem>('/fixtures', { date, timezone }),
    /** One fixture with its events, team statistics and player statistics. */
    fixtureById: async (id: number, timezone: string): Promise<ApiFixtureDetail | null> =>
      (await get<ApiFixtureDetail>('/fixtures', { id, timezone }))[0] ?? null,
    lastFixtures: (teamId: number, count: number, timezone: string) =>
      get<ApiFixtureItem>('/fixtures', { team: teamId, last: count, timezone }),
    headToHead: (_fixtureId: number, homeId: number, awayId: number, count: number, timezone: string) =>
      get<ApiFixtureItem>('/fixtures/headtohead', { h2h: `${homeId}-${awayId}`, last: count, timezone }),
    squad: async (teamId: number): Promise<ApiSquad | null> =>
      (await get<ApiSquad>('/players/squads', { team: teamId }))[0] ?? null,
    standings: async (leagueId: number, season: number): Promise<ApiStandingsItem | null> =>
      (await get<ApiStandingsItem>('/standings', { league: leagueId, season }))[0] ?? null,
    topScorers: async (leagueId: number, season: number) => {
      const scorers = await get<{
        player: { name: string };
        statistics: { goals: { total: number | null } }[];
      }>('/players/topscorers', { league: leagueId, season });
      return scorers.map(({ player, statistics }) => ({
        name: player.name,
        goals: statistics[0]?.goals.total ?? 0,
      }));
    },
    teams: (leagueId: number, season: number) => get<ApiTeamInfo>('/teams', { league: leagueId, season }),
    competitionFixtures: (leagueId: number, season: number, timezone: string) =>
      get<ApiFixtureItem>('/fixtures', { league: leagueId, season, timezone }),
    finishedFixtures: (leagueId: number, season: number, timezone: string) =>
      get<ApiFixtureItem>('/fixtures', { league: leagueId, season, status: 'FT-AET-PEN', timezone }),
  };
};

export type ApiFootballClient = FootballClient;
