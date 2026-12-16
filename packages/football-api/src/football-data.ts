import type {
  ApiEvent,
  ApiFixtureDetail,
  ApiFixtureItem,
  ApiGoals,
  ApiRecord,
  ApiSquadPlayer,
  ApiStanding,
  ApiTeamInfo,
} from './api-types';
import { ApiFootballError, type FootballClient } from './client';

/**
 * football-data.org v4, adapted to the API-Football shapes the feed reads.
 * Docs: https://docs.football-data.org/general/v4/index.html
 *
 * Its free plan has this season's fixtures, scores and tables for most of
 * Hunch's leagues, but no player photos, shots, corners or live minute, and
 * possibly no scorers or bookings. Whatever it leaves out stays out, so those
 * markets say "can't tell" instead of guessing.
 */

const DEFAULT_BASE_URL = 'https://api.football-data.org/v4';
/** The free plan allows 10 requests a minute. */
const REQUESTS_PER_MINUTE = 10;
const MINUTE_MS = 60_000;
/** How far back to look for a club's last results. */
const FORM_LOOKBACK_DAYS = 120;

/** football-data.org competition codes for the API-Football league ids in leagues.ts. */
const COMPETITION_CODES: Readonly<Record<number, string>> = {
  39: 'PL',
  140: 'PD',
  135: 'SA',
  78: 'BL1',
  61: 'FL1',
  88: 'DED',
  94: 'PPL',
  2: 'CL',
  4: 'EC',
  1: 'WC',
};
const LEAGUE_IDS: Readonly<Record<string, number>> = Object.fromEntries(
  Object.entries(COMPETITION_CODES).map(([id, code]) => [code, Number(id)]),
);

/** The competitions football-data.org can serve, as API-Football league ids. */
export const FOOTBALL_DATA_LEAGUE_IDS: readonly number[] = Object.keys(COMPETITION_CODES).map(Number);

type FdScore = { readonly home: number | null; readonly away: number | null };
type FdTeam = {
  readonly id: number;
  readonly name: string;
  readonly shortName?: string | null;
  readonly crest?: string | null;
};
type FdPerson = { readonly id: number | null; readonly name: string | null } | null;

type FdMatch = {
  readonly id: number;
  readonly utcDate: string;
  readonly status: string;
  readonly stage?: string;
  readonly matchday?: number | null;
  readonly minute?: number | string | null;
  readonly competition: { readonly id: number; readonly code: string; readonly name: string };
  readonly season: { readonly startDate: string };
  readonly homeTeam: FdTeam;
  readonly awayTeam: FdTeam;
  readonly score: {
    readonly winner: 'HOME_TEAM' | 'AWAY_TEAM' | 'DRAW' | null;
    readonly duration: 'REGULAR' | 'EXTRA_TIME' | 'PENALTY_SHOOTOUT';
    readonly fullTime: FdScore;
    readonly halfTime: FdScore;
    readonly regularTime?: FdScore;
    readonly extraTime?: FdScore;
    readonly penalties?: FdScore;
  };
  readonly goals?: readonly {
    readonly minute: number | null;
    readonly injuryTime?: number | null;
    readonly type: string;
    readonly team: { readonly id: number };
    readonly scorer: FdPerson;
    readonly assist: FdPerson;
  }[];
  readonly bookings?: readonly {
    readonly minute: number | null;
    readonly team: { readonly id: number };
    readonly player: FdPerson;
    readonly card: string;
  }[];
};

type FdTableRow = {
  readonly position: number;
  readonly team: FdTeam;
  readonly playedGames: number;
  readonly won: number;
  readonly draw: number;
  readonly lost: number;
  readonly points: number;
  readonly goalsFor: number;
  readonly goalsAgainst: number;
  readonly goalDifference: number;
};

type FdStandings = {
  readonly standings: readonly { readonly type: string; readonly table: readonly FdTableRow[] }[];
};

type FdSquadMember = {
  readonly id: number;
  readonly name: string;
  readonly position: string | null;
  readonly shirtNumber?: number | null;
};

type FdTeamDetail = FdTeam & {
  readonly tla?: string | null;
  readonly founded?: number | null;
  readonly venue?: string | null;
  readonly area?: { readonly name?: string | null } | null;
  readonly squad?: readonly FdSquadMember[];
};

const NONE: ApiGoals = { home: null, away: null };

const DAY_MS = 24 * 60 * 60 * 1000;
const addDays = (date: string, days: number): string =>
  new Date(Date.parse(`${date}T12:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

const calendarDate = (iso: string, timeZone: string): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date(iso));

const LIVE_CODES: Readonly<Record<string, string>> = { IN_PLAY: 'LIVE', LIVE: 'LIVE', PAUSED: 'HT' };
const OTHER_CODES: Readonly<Record<string, string>> = {
  SCHEDULED: 'NS',
  TIMED: 'NS',
  POSTPONED: 'PST',
  SUSPENDED: 'SUSP',
  CANCELLED: 'CANC',
  AWARDED: 'AWD',
};

const finishedCode = (match: FdMatch): string =>
  match.score.duration === 'PENALTY_SHOOTOUT' ? 'PEN' : match.score.duration === 'EXTRA_TIME' ? 'AET' : 'FT';

/**
 * The free plan doesn't send the minute, so it's estimated from kick-off: real
 * time, less a 15-minute half-time once past 45, capped at 90.
 */
const minuteOf = (match: FdMatch, now: number): number | null => {
  const sent = Number(match.minute);
  if (Number.isFinite(sent) && sent > 0) return sent;
  if (match.status === 'PAUSED') return 45;
  const played = Math.floor((now - Date.parse(match.utcDate)) / MINUTE_MS);
  if (played <= 0) return 1;
  return Math.min(90, played > 60 ? played - 15 : Math.min(played, 45));
};

const toTeamRef = (team: FdTeam) => ({
  id: team.id,
  name: team.shortName || team.name,
  logo: team.crest ?? '',
});

const STAGE_NAMES: Readonly<Record<string, string>> = {
  LAST_32: 'Round of 32',
  LAST_16: 'Round of 16',
  QUARTER_FINALS: 'Quarter-finals',
  SEMI_FINALS: 'Semi-finals',
  FINAL: 'Final',
  PLAYOFFS: 'Knockout round play-offs',
};

/** The round a match belongs to, in the words API-Football uses. */
const roundOf = (match: FdMatch): string | undefined => {
  const { stage, matchday } = match;
  if (!stage) return undefined;
  if (stage === 'REGULAR_SEASON' || stage === 'LEAGUE_STAGE') return `League Stage - ${matchday ?? 0}`;
  return STAGE_NAMES[stage] ?? stage.replaceAll('_', ' ').toLowerCase();
};

const roundField = (match: FdMatch): { round?: string } => {
  const round = roundOf(match);
  return round === undefined ? {} : { round };
};

const toItem = (match: FdMatch, now: number): ApiFixtureItem | null => {
  const leagueId = LEAGUE_IDS[match.competition.code];
  if (leagueId === undefined) return null;
  const { score } = match;
  const isFinished = match.status === 'FINISHED';
  const code = isFinished
    ? finishedCode(match)
    : (LIVE_CODES[match.status] ?? OTHER_CODES[match.status] ?? 'TBD');
  // After extra time, fullTime includes it; Hunch settles on 90 minutes, which is regularTime.
  const ninety = score.duration === 'REGULAR' ? score.fullTime : (score.regularTime ?? NONE);
  return {
    fixture: {
      id: match.id,
      date: match.utcDate,
      status: { short: code, elapsed: code === 'LIVE' || code === 'HT' ? minuteOf(match, now) : null },
    },
    league: {
      id: leagueId,
      name: match.competition.name,
      season: Number(match.season.startDate.slice(0, 4)),
      ...roundField(match),
    },
    teams: {
      home: { ...toTeamRef(match.homeTeam), winner: isFinished ? score.winner === 'HOME_TEAM' : null },
      away: { ...toTeamRef(match.awayTeam), winner: isFinished ? score.winner === 'AWAY_TEAM' : null },
    },
    goals: score.fullTime,
    score: {
      halftime: score.halfTime,
      fulltime: isFinished ? ninety : NONE,
      extratime: score.duration === 'REGULAR' ? NONE : (score.extraTime ?? { home: 0, away: 0 }),
      penalty: score.duration === 'PENALTY_SHOOTOUT' ? (score.penalties ?? NONE) : NONE,
    },
  };
};

const person = (who: FdPerson) => ({ id: who?.id ?? null, name: who?.name ?? null });

const GOAL_DETAIL: Readonly<Record<string, string>> = { OWN: 'Own Goal', PENALTY: 'Penalty' };
const CARD_DETAIL: Readonly<Record<string, string>> = {
  YELLOW: 'Yellow Card',
  YELLOW_RED: 'Second Yellow card',
  RED: 'Red Card',
};

/**
 * Goals and bookings as API-Football events, only when they're complete: every
 * goal in the score is listed. On a plan that sends empty lists, a match would
 * otherwise look goalless and card-free, and settle markets wrongly.
 */
const eventsOf = (match: FdMatch): ApiEvent[] | undefined => {
  const total = (match.score.fullTime.home ?? 0) + (match.score.fullTime.away ?? 0);
  const goals = match.goals ?? [];
  const bookings = match.bookings ?? [];
  if (!match.goals || goals.length !== total || (total === 0 && bookings.length === 0)) return undefined;
  return [
    ...goals.map((goal): ApiEvent => ({
      time: { elapsed: goal.minute ?? 0, extra: goal.injuryTime ?? null },
      team: { id: goal.team.id },
      player: person(goal.scorer),
      assist: person(goal.assist),
      type: 'Goal',
      detail: GOAL_DETAIL[goal.type] ?? 'Normal Goal',
    })),
    ...bookings.map((booking): ApiEvent => ({
      time: { elapsed: booking.minute ?? 0, extra: null },
      team: { id: booking.team.id },
      player: person(booking.player),
      assist: { id: null, name: null },
      type: 'Card',
      detail: CARD_DETAIL[booking.card] ?? 'Yellow Card',
    })),
  ];
};

const toRecord = (row: FdTableRow | undefined): ApiRecord => ({
  played: row?.playedGames ?? 0,
  win: row?.won ?? 0,
  draw: row?.draw ?? 0,
  lose: row?.lost ?? 0,
  goals: { for: row?.goalsFor ?? 0, against: row?.goalsAgainst ?? 0 },
});

const POSITION_GROUPS: readonly (readonly [RegExp, string])[] = [
  [/goal/i, 'Goalkeeper'],
  [/defen|back/i, 'Defender'],
  [/midfield/i, 'Midfielder'],
  [/offen|forward|wing|striker|attack/i, 'Attacker'],
];

const positionGroup = (position: string | null): string =>
  POSITION_GROUPS.find(([pattern]) => pattern.test(position ?? ''))?.[1] ?? 'Midfielder';

export type FootballDataClientOptions = {
  readonly apiKey: string;
  readonly baseUrl?: string;
  readonly fetch?: typeof fetch;
  readonly now?: () => number;
  /** Waits for the rate limit. Injected for tests. */
  readonly sleep?: (ms: number) => Promise<void>;
};

export const createFootballDataClient = ({
  apiKey,
  baseUrl = DEFAULT_BASE_URL,
  fetch: fetchImpl = fetch,
  now = Date.now,
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
}: FootballDataClientOptions): FootballClient => {
  /** Start times of recent requests, so a burst waits instead of being refused. */
  let recent: number[] = [];
  let queue = Promise.resolve();
  const takeSlot = (): Promise<void> => {
    const turn = queue.then(async () => {
      recent = recent.filter((time) => now() - time < MINUTE_MS);
      const oldest = recent[0];
      if (recent.length >= REQUESTS_PER_MINUTE && oldest !== undefined) {
        await sleep(MINUTE_MS - (now() - oldest) + 50);
        recent = recent.slice(1);
      }
      recent.push(now());
    });
    queue = turn.catch(() => undefined);
    return turn;
  };

  /**
   * The key's 10-a-minute limit is shared by everything using it (the web server and
   * the scheduled jobs), so a request can still be refused. The answer says how long
   * to wait; one wait and retry covers it.
   */
  const fetchWithRetry = async (url: URL, retried = false): Promise<Response> => {
    await takeSlot();
    const res = await fetchImpl(url, { headers: { 'X-Auth-Token': apiKey } });
    if (res.status !== 429 || retried) return res;
    const waitSeconds = Number(res.headers.get('X-RequestCounter-Reset'));
    const waitMs =
      Number.isFinite(waitSeconds) && waitSeconds > 0 ? Math.min(waitSeconds, 60) * 1000 : MINUTE_MS;
    await sleep(waitMs + 250);
    return fetchWithRetry(url, true);
  };

  const get = async <T>(path: string, params: Readonly<Record<string, string | number>> = {}): Promise<T> => {
    const url = new URL(`${baseUrl}${path}`);
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
    const res = await fetchWithRetry(url);
    if (res.status === 404) throw new ApiFootballError(`football-data.org ${path}: not found`);
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new ApiFootballError(`football-data.org ${path} answered ${res.status} ${body.slice(0, 200)}`);
    }
    // The provider's documented shape; only the fields read below are relied on.
    return (await res.json()) as T;
  };

  const items = (matches: readonly FdMatch[]) =>
    matches.map((match) => toItem(match, now())).filter((item) => item !== null);

  return {
    fixturesOnDate: async (date, timezone) => {
      // The API filters by UTC date, so ask for the day either side and keep the local date.
      const { matches } = await get<{ matches: FdMatch[] }>('/matches', {
        dateFrom: addDays(date, -1),
        dateTo: addDays(date, 1),
        competitions: Object.values(COMPETITION_CODES).join(','),
      });
      return items(matches.filter((match) => calendarDate(match.utcDate, timezone) === date));
    },

    fixtureById: async (id) => {
      const match = await get<FdMatch>(`/matches/${id}`);
      const item = toItem(match, now());
      if (!item) return null;
      const events = eventsOf(match);
      const detail: ApiFixtureDetail = events ? { ...item, events } : item;
      return detail;
    },

    lastFixtures: async (teamId, count) => {
      const today = new Date(now()).toISOString().slice(0, 10);
      const { matches } = await get<{ matches: FdMatch[] }>(`/teams/${teamId}/matches`, {
        status: 'FINISHED',
        dateFrom: addDays(today, -FORM_LOOKBACK_DAYS),
        dateTo: today,
      });
      return items(matches)
        .toSorted((a, b) => Date.parse(b.fixture.date) - Date.parse(a.fixture.date))
        .slice(0, count);
    },

    headToHead: async (fixtureId, _homeId, _awayId, count) => {
      const { matches } = await get<{ matches: FdMatch[] }>(`/matches/${fixtureId}/head2head`, {
        limit: count,
      });
      // Head to head covers every competition, so it skips the Hunch-leagues filter.
      return matches.flatMap((match) => {
        const item = toItem({ ...match, competition: { ...match.competition, code: 'PL' } }, now());
        return item ? [item] : [];
      });
    },

    squad: async (teamId) => {
      const team = await get<FdTeamDetail>(`/teams/${teamId}`);
      if (!team.squad?.length) return null;
      return {
        team: toTeamRef(team),
        players: team.squad.map((member): ApiSquadPlayer => ({
          id: member.id,
          name: member.name,
          number: member.shirtNumber ?? null,
          position: positionGroup(member.position),
          photo: '',
        })),
      };
    },

    standings: async (leagueId, season) => {
      const code = COMPETITION_CODES[leagueId];
      if (!code) return null;
      const { standings } = await get<FdStandings>(`/competitions/${code}/standings`, { season });
      const tableOf = (type: string) => standings.find((standing) => standing.type === type)?.table ?? [];
      const home = new Map(tableOf('HOME').map((row) => [row.team.id, row]));
      const away = new Map(tableOf('AWAY').map((row) => [row.team.id, row]));
      const rows = tableOf('TOTAL').map((row): ApiStanding => ({
        rank: row.position,
        team: toTeamRef(row.team),
        points: row.points,
        goalsDiff: row.goalDifference,
        all: toRecord(row),
        home: toRecord(home.get(row.team.id)),
        away: toRecord(away.get(row.team.id)),
      }));
      return { league: { id: leagueId, standings: [rows] } };
    },

    topScorers: async (leagueId, season) => {
      const code = COMPETITION_CODES[leagueId];
      if (!code) return [];
      const { scorers } = await get<{
        scorers: { player: { name: string }; goals: number | null }[];
      }>(`/competitions/${code}/scorers`, { season, limit: 20 });
      return scorers.map(({ player, goals }) => ({ name: player.name, goals: goals ?? 0 }));
    },

    finishedFixtures: async (leagueId, season) => {
      const code = COMPETITION_CODES[leagueId];
      if (!code) return [];
      const { matches } = await get<{ matches: FdMatch[] }>(`/competitions/${code}/matches`, {
        season,
        status: 'FINISHED',
      });
      return items(matches);
    },

    competitionFixtures: async (leagueId, season) => {
      const code = COMPETITION_CODES[leagueId];
      if (!code) return [];
      const { matches } = await get<{ matches: FdMatch[] }>(`/competitions/${code}/matches`, { season });
      return items(matches);
    },

    teams: async (leagueId, season) => {
      const code = COMPETITION_CODES[leagueId];
      if (!code) return [];
      const { teams } = await get<{ teams: FdTeamDetail[] }>(`/competitions/${code}/teams`, { season });
      return teams.map((team): ApiTeamInfo => ({
        team: {
          ...toTeamRef(team),
          code: team.tla ?? null,
          country: team.area?.name ?? null,
          founded: team.founded ?? null,
        },
        // football-data.org names the ground but not its city or capacity.
        venue: { name: team.venue ?? null, city: null, capacity: null },
      }));
    },
  };
};
