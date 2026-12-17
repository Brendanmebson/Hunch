import type {
  CupProgress,
  Fixture,
  FixtureStats,
  LeagueTable,
  MatchEvent,
  MatchGoal,
  Outcome,
  Squads,
} from '@hunch/types';
import type { ApiFixtureDetail, ApiFixtureItem, ApiStanding } from './api-types';
import { createTtlCache, type TtlCache } from './cache';
import type { FootballClient } from './client';
import { toCupProgress } from './cup-progress';
import { toLeagueTable } from './league-table';
import { hunchLeagueOf, LEAGUES_VERSION } from './leagues';
import { apiFixtureIdOf, isYouthMatch, toFixture, toFixtureStatus } from './map-fixture';
import { toMatchEvents, toMatchGoals } from './map-goals';
import { toOutcome } from './map-outcome';
import { pickSquadSlots } from './map-squad';
import { expectedGoals, toForm, toHeadToHead, toTablePreview } from './map-stats';
import { matchweekOf, todayIn } from './matchweek';
import { currentSeason } from './records';
import { matchInterest, SELECTION_LIMITS, selectMatches, type SelectionLimits } from './select';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/**
 * How long each kind of answer is reused. Every refresh is one API request, and
 * the free plan allows 100 a day, so these lean long. On a paid plan, shorten
 * LIVE for fresher scores.
 */
export const CACHE_TTL = {
  /** A day's fixtures while any of them is being played. */
  LIVE: 2 * MINUTE,
  /** Today's fixtures, or one fixture, when nothing is live. */
  IDLE: 15 * MINUTE,
  /** A later day in the matchweek: only kick-off times can change. */
  LATER_DAY: 1 * HOUR,
  /**
   * The matchweek's chosen matches. Kept for the whole block (and keyed by it),
   * so the line-up doesn't change while people are picking. A server restart
   * chooses again, from the tables as they stand then.
   */
  SELECTION: 4 * 24 * HOUR,
  /** Finished matches don't change, so their answers are kept for a month. */
  FINISHED: 30 * 24 * HOUR,
  STANDINGS: 6 * HOUR,
  /** A cup's rounds change a few times a week at most. */
  CUP_PROGRESS: 1 * HOUR,
  FORM: 6 * HOUR,
  SQUAD: 24 * HOUR,
} as const;

const FORM_MATCHES = 5;
const MEETINGS = 5;

export type FootballFeedOptions = {
  readonly client: FootballClient;
  /** IANA zone for "today" and kick-off times, e.g. Africa/Lagos. */
  readonly timeZone: string;
  readonly now?: () => Date;
  readonly cache?: TtlCache;
  readonly limits?: SelectionLimits;
};

const ttlForStatus = (item: ApiFixtureItem | null): number => {
  const status = item ? toFixtureStatus(item) : null;
  if (status?.kind === 'live') return CACHE_TTL.LIVE;
  return status?.kind === 'finished' ? CACHE_TTL.FINISHED : CACHE_TTL.IDLE;
};

/**
 * Hunch's fixtures, stats and results from API-Football, cached in memory.
 * Server only. Each method answers null for ids that aren't API-Football ones.
 */
export const createFootballFeed = ({
  client,
  timeZone,
  now = () => new Date(),
  cache = createTtlCache(),
  limits = SELECTION_LIMITS,
}: FootballFeedOptions) => {
  const standings = (leagueId: number, season: number): Promise<readonly ApiStanding[] | null> =>
    cache
      .get(
        `standings:${leagueId}:${season}`,
        () => CACHE_TTL.STANDINGS,
        async () => (await client.standings(leagueId, season))?.league.standings[0] ?? null,
      )
      // A missing table only costs better rates, so it never fails the fixture.
      .catch(() => null);

  const detail = (apiId: number): Promise<ApiFixtureDetail | null> =>
    cache.get(`fixture:${apiId}`, ttlForStatus, () => client.fixtureById(apiId, timeZone));

  const squadSlots = (teamId: number) =>
    cache
      .get(
        `squad:${teamId}`,
        () => CACHE_TTL.SQUAD,
        async () => pickSquadSlots(await client.squad(teamId)),
      )
      .catch(() => null);

  const squadsFor = async (item: ApiFixtureItem): Promise<Squads | null> => {
    const [home, away] = await Promise.all([squadSlots(item.teams.home.id), squadSlots(item.teams.away.id)]);
    return home && away ? { home, away } : null;
  };

  const withRates = async (item: ApiFixtureItem): Promise<Fixture | null> => {
    if (!hunchLeagueOf(item.league.id)) return null;
    const table = await standings(item.league.id, item.league.season);
    return toFixture(item, expectedGoals(table, item.teams.home.id, item.teams.away.id));
  };

  /** Every playable fixture on a date in a competition Hunch offers. */
  const fixturesOn = async (date: string): Promise<readonly ApiFixtureItem[]> => {
    const isToday = date === todayIn(now(), timeZone);
    const items = await cache.get(
      `day:${LEAGUES_VERSION}:${date}`,
      (day: readonly ApiFixtureItem[]) => {
        const kinds = day.map((item) => toFixtureStatus(item)?.kind);
        if (kinds.includes('live')) return CACHE_TTL.LIVE;
        if (kinds.every((kind) => kind !== 'scheduled')) return CACHE_TTL.FINISHED;
        return isToday ? CACHE_TTL.IDLE : CACHE_TTL.LATER_DAY;
      },
      () => client.fixturesOnDate(date, timeZone),
    );
    return items.filter(
      (item) => hunchLeagueOf(item.league.id) && !isYouthMatch(item) && toFixtureStatus(item),
    );
  };

  /** The matchweek's chosen API-Football ids, worked out once per block. */
  const selectionFor = (dates: readonly string[], items: readonly ApiFixtureItem[]) =>
    cache.get(
      `selection:${LEAGUES_VERSION}:${dates[0] ?? ''}`,
      () => CACHE_TTL.SELECTION,
      async () => {
        const candidates = await Promise.all(
          items.map(async (item) => ({
            item,
            interest: matchInterest(item, await standings(item.league.id, item.league.season)),
          })),
        );
        return selectMatches(candidates, limits);
      },
    );

  /** A block's chosen matches, from its days' fixture lists and its saved selection. */
  const chosenIn = async (dates: readonly string[]): Promise<readonly ApiFixtureItem[]> => {
    const byId = new Map(
      (await Promise.all(dates.map(fixturesOn))).flat().map((item) => [item.fixture.id, item]),
    );
    const items = [...byId.values()];
    const chosen = new Set(await selectionFor(dates, items));
    return items.filter((item) => chosen.has(item.fixture.id));
  };

  /** The block's one pick deadline: its first kick-off. */
  const deadlineOf = (items: readonly ApiFixtureItem[]): string | undefined =>
    items.map((item) => item.fixture.date).toSorted((a, b) => Date.parse(a) - Date.parse(b))[0];

  const withDeadline = (fixture: Fixture, lockAt: string | undefined): Fixture =>
    lockAt === undefined ? fixture : { ...fixture, lockAt };

  const findDetail = async (fixtureId: string): Promise<ApiFixtureDetail | null> => {
    const apiId = apiFixtureIdOf(fixtureId);
    return apiId === null ? null : detail(apiId);
  };

  return {
    /**
     * The matchweek's chosen matches, by kick-off. Finished ones stay, so results
     * show. Every one closes for picks at the block's first kick-off.
     */
    listFixtures: async (): Promise<readonly Fixture[]> => {
      const chosen = await chosenIn(matchweekOf(now(), timeZone).dates);
      const lockAt = deadlineOf(chosen);
      const fixtures = await Promise.all(chosen.map(withRates));
      return fixtures
        .filter((fixture) => fixture !== null)
        .map((fixture) => withDeadline(fixture, lockAt))
        .toSorted((a, b) => a.kickoffAt.localeCompare(b.kickoffAt) || a.league.localeCompare(b.league));
    },

    /**
     * Every match of the matchweek in any competition Hunch offers, chosen or not,
     * by kick-off. Chosen ones carry the block's pick deadline; the rest close at
     * their own kick-off. Meant for browsing scores, not for the pick list.
     */
    listAllFixtures: async (): Promise<readonly Fixture[]> => {
      const dates = matchweekOf(now(), timeZone).dates;
      const byId = new Map(
        (await Promise.all(dates.map(fixturesOn))).flat().map((item) => [item.fixture.id, item]),
      );
      const items = [...byId.values()];
      const chosen = new Set(await selectionFor(dates, items));
      const lockAt = deadlineOf(items.filter((item) => chosen.has(item.fixture.id)));
      const fixtures = await Promise.all(
        items.map(async (item) => {
          const fixture = await withRates(item);
          return fixture && chosen.has(item.fixture.id) ? withDeadline(fixture, lockAt) : fixture;
        }),
      );
      return fixtures
        .filter((fixture) => fixture !== null)
        .toSorted((a, b) => a.kickoffAt.localeCompare(b.kickoffAt) || a.league.localeCompare(b.league));
    },

    /** One fixture, with the real players behind the six player-market slots. */
    getFixture: async (fixtureId: string): Promise<Fixture | null> => {
      const item = await findDetail(fixtureId);
      if (!item) return null;
      const [fixture, squads, block] = await Promise.all([
        withRates(item),
        squadsFor(item),
        chosenIn(matchweekOf(new Date(item.fixture.date), timeZone).dates),
      ]);
      if (!fixture) return null;
      // Only matches Hunch chose share the block deadline; any other closes at its own kick-off.
      const lockAt = block.some((chosen) => chosen.fixture.id === item.fixture.id)
        ? deadlineOf(block)
        : undefined;
      const withLock = withDeadline(fixture, lockAt);
      return squads ? { ...withLock, squads } : withLock;
    },

    /** The full-time record, once the match is finished. */
    getOutcome: async (fixtureId: string): Promise<Outcome | null> => {
      const item = await findDetail(fixtureId);
      if (!item || toFixtureStatus(item)?.kind !== 'finished') return null;
      const league = hunchLeagueOf(item.league.id);
      return toOutcome(item, await squadsFor(item), league?.isCup ?? false);
    },

    /** Who scored and when, for a match that is live or finished. Null before kick-off. */
    getMatchGoals: async (fixtureId: string): Promise<readonly MatchGoal[] | null> => {
      const item = await findDetail(fixtureId);
      const kind = item ? toFixtureStatus(item)?.kind : null;
      if (!item || (kind !== 'live' && kind !== 'finished')) return null;
      return toMatchGoals(item);
    },

    /** Goals, cards and substitutions in order, for a match that is live or finished. Null before kick-off. */
    getMatchEvents: async (fixtureId: string): Promise<readonly MatchEvent[] | null> => {
      const item = await findDetail(fixtureId);
      const kind = item ? toFixtureStatus(item)?.kind : null;
      if (!item || (kind !== 'live' && kind !== 'finished')) return null;
      return toMatchEvents(item);
    },

    /**
     * A real league's table this season, with each club's last five results and the
     * league's numbers. Null for cups and leagues Hunch doesn't offer.
     */
    getLeagueTable: async (leagueId: number): Promise<LeagueTable | null> => {
      const league = hunchLeagueOf(leagueId);
      if (!league || league.isCup) return null;
      const season = currentSeason(now());
      const [table, finished] = await Promise.all([
        standings(leagueId, season),
        cache
          .get(
            `results:${leagueId}:${season}`,
            () => CACHE_TTL.STANDINGS,
            () => client.finishedFixtures(leagueId, season, timeZone),
          )
          // Without results the table still shows, just without form and numbers.
          .catch((): readonly ApiFixtureItem[] => []),
      ]);
      return table ? toLeagueTable(leagueId, league.name, season, table, finished) : null;
    },

    /**
     * How far a cup has got this season, round by round. Null for leagues and
     * competitions Hunch doesn't offer. Empty rounds when the provider has no
     * matches for the cup.
     */
    getCupProgress: async (leagueId: number): Promise<CupProgress | null> => {
      const league = hunchLeagueOf(leagueId);
      if (!league?.isCup) return null;
      const season = currentSeason(now());
      const matches = await cache.get(
        `cup:${leagueId}:${season}`,
        () => CACHE_TTL.CUP_PROGRESS,
        () => client.competitionFixtures(leagueId, season, timeZone),
      );
      return toCupProgress(leagueId, league.name, season, matches);
    },

    getFixtureStats: async (fixtureId: string): Promise<FixtureStats | null> => {
      const item = await findDetail(fixtureId);
      if (!item) return null;
      const homeId = item.teams.home.id;
      const awayId = item.teams.away.id;
      const form = (teamId: number) =>
        cache.get(
          `form:${teamId}`,
          () => CACHE_TTL.FORM,
          () => client.lastFixtures(teamId, FORM_MATCHES, timeZone),
        );
      const [homeForm, awayForm, meetings, table] = await Promise.all([
        form(homeId),
        form(awayId),
        cache.get(
          `h2h:${Math.min(homeId, awayId)}-${Math.max(homeId, awayId)}`,
          () => CACHE_TTL.FORM,
          () => client.headToHead(item.fixture.id, homeId, awayId, MEETINGS, timeZone),
        ),
        hunchLeagueOf(item.league.id)?.isCup ? null : standings(item.league.id, item.league.season),
      ]);
      return {
        homeForm: toForm(homeId, homeForm, timeZone),
        awayForm: toForm(awayId, awayForm, timeZone),
        headToHead: toHeadToHead(meetings, timeZone),
        table: table ? toTablePreview(table, homeId, awayId) : null,
      };
    },
  };
};

export type FootballFeed = ReturnType<typeof createFootballFeed>;
