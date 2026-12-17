export type Side = 'H' | 'A';
export type ResultCode = 'H' | 'D' | 'A';

/** Squad slot 0–5: the six players each side offers in player markets. */
export type SquadSlot = 0 | 1 | 2 | 3 | 4 | 5;
export type PlayerKey = `${Side}${SquadSlot}`;

export type Score = readonly [home: number, away: number];

export type Team = {
  readonly name: string;
  /** Kit colour as #rrggbb, used for crests and the result split bar. */
  readonly colour: string;
  /** Crest image from the football data feed. Seed teams use the files in public/crests. */
  readonly logoUrl?: string;
};

/** A real player filling one of the six squad slots in player markets. */
export type SquadPlayer = {
  readonly id: string;
  readonly name: string;
  /** Shirt number, when the feed knows it. */
  readonly shirt: string | null;
  readonly photoUrl: string | null;
};

/** Six players per side, in squad-slot order (0–5). Missing on seed fixtures, which show shirt numbers. */
export type Squads = { readonly home: readonly SquadPlayer[]; readonly away: readonly SquadPlayer[] };

export type FixtureStatus =
  | { readonly kind: 'scheduled' }
  | { readonly kind: 'live'; readonly minute: number; readonly score: Score }
  | { readonly kind: 'finished'; readonly score: Score; readonly halfTime: Score };

export type Fixture = {
  readonly id: string;
  readonly league: string;
  readonly kickoffAt: string;
  readonly home: Team;
  readonly away: Team;
  /** Expected goals for each side. Seed data uses them to simulate picks. */
  readonly homeRate: number;
  readonly awayRate: number;
  readonly isCup: boolean;
  readonly status: FixtureStatus;
  /**
   * When picks close, if not at this match's own kick-off. Live-feed matches all
   * close at their matchweek's first kick-off, so the whole block has one deadline.
   */
  readonly lockAt?: string;
  /** Who the player-market slots are. Only set by the live feed, on a single fixture. */
  readonly squads?: Squads;
};

export type Goal = {
  readonly side: Side;
  readonly minute: number;
  /** Null when the scorer isn't one of the six players offered (or it was an own goal). */
  readonly scorer: PlayerKey | null;
  readonly assist: PlayerKey | null;
};

/** One goal as the match page lists it: who scored and when. The scorer is a name, not a squad slot, so every goal shows. */
export type MatchGoal = {
  readonly side: Side;
  /** The minute shown, without stoppage time: 45 for a goal in 45+2. */
  readonly minute: number;
  /** Stoppage minutes after the half: 2 for 45+2. Null in normal time. */
  readonly extra: number | null;
  /** Null when the feed doesn't name the scorer. */
  readonly scorer: string | null;
  readonly kind: 'goal' | 'penalty' | 'own-goal';
};

/** One thing that happened in a match: a goal, a booking or a substitution. */
export type MatchEvent = {
  readonly side: Side;
  readonly minute: number;
  readonly extra: number | null;
  readonly kind: MatchGoal['kind'] | 'yellow' | 'second-yellow' | 'red' | 'sub';
  /** The scorer or booked player; for a substitution, the player coming off. Null when not named. */
  readonly player: string | null;
  /** For a substitution, the player coming on. */
  readonly other: string | null;
};

export type CornerRecord = {
  readonly home: number;
  readonly away: number;
  /** Missing when the feed only knows totals; markets that need it can't settle. */
  readonly first?: Side | 'N';
  readonly raceToFive?: Side | 'N';
};

export type CardRecord = { readonly yellow: number; readonly red: number };

export type CupMethod = 'ET' | 'P';

/**
 * What happened in a match, as far as it is known. Goals by half are always
 * known. Every other detail is optional: when it's missing, markets that need it
 * return null ("can't tell") instead of guessing.
 */
export type Outcome = {
  readonly h1: number;
  readonly a1: number;
  readonly h2: number;
  readonly a2: number;
  readonly goals?: readonly Goal[];
  readonly corners?: CornerRecord;
  readonly cards?: CardRecord;
  readonly booked?: readonly PlayerKey[];
  readonly penalty?: boolean;
  readonly shotsOnTarget?: Readonly<Partial<Record<PlayerKey, number>>>;
  /** Cup ties level after 90 minutes only. */
  readonly cupWinner?: Side;
  readonly cupMethod?: CupMethod;
};

export type FormResult = 'W' | 'D' | 'L';

export type FormMatch = {
  readonly date: string;
  readonly opponent: string;
  readonly isHome: boolean;
  readonly goalsFor: number;
  readonly goalsAgainst: number;
  readonly result: FormResult;
};

export type HeadToHeadMeeting = {
  readonly date: string;
  readonly home: string;
  readonly away: string;
  readonly homeGoals: number;
  readonly awayGoals: number;
};

export type StandingRow = {
  readonly position: number;
  readonly club: string;
  readonly played: number;
  readonly won: number;
  readonly drawn: number;
  readonly lost: number;
  readonly goalDifference: number;
  readonly points: number;
};

export type FixtureStats = {
  readonly homeForm: readonly FormMatch[];
  readonly awayForm: readonly FormMatch[];
  readonly headToHead: readonly HeadToHeadMeeting[];
  /** Null for cup ties. Shows only part of the league, so `leagueSize` says how many clubs it has. */
  readonly table: { readonly rows: readonly StandingRow[]; readonly leagueSize: number } | null;
};

/** The Pro / stats-pack numbers. Pairs are [home, away]. */
export type DeepStats = {
  readonly cornersPerGame: readonly [number, number];
  readonly cardsPerGame: readonly [number, number];
  readonly averageFirstGoalMinute: readonly [number, number];
  /** Out of the group's last 10 calls on these clubs. */
  readonly groupCallsRight: number;
  /** Percentage of your picks right in this league. */
  readonly yourHitRate: number;
  /** Matches over 2.5 goals in each club's last 10. */
  readonly over25InLast10: readonly [number, number];
};

/** One club's line in a real league's table. Form is oldest first, newest last. */
export type LeagueTableRow = {
  readonly position: number;
  readonly club: string;
  readonly crestUrl: string | null;
  readonly played: number;
  readonly won: number;
  readonly drawn: number;
  readonly lost: number;
  readonly goalsFor: number;
  readonly goalsAgainst: number;
  readonly goalDifference: number;
  readonly points: number;
  readonly form: readonly FormResult[];
};

/** How the league's finished matches have gone this season. Shares are 0–1. */
export type LeagueNumbers = {
  readonly matches: number;
  readonly goalsPerMatch: number;
  readonly homeWinShare: number;
  readonly drawShare: number;
  readonly awayWinShare: number;
  readonly bothScoredShare: number;
  readonly over25Share: number;
};

export type LeagueTable = {
  readonly leagueId: number;
  readonly league: string;
  /** The year the season started. */
  readonly season: number;
  readonly rows: readonly LeagueTableRow[];
  /** Null until the season has finished matches. */
  readonly numbers: LeagueNumbers | null;
};

/** One knockout tie, both legs folded together. A null score means it isn't settled yet. */
export type CupTie = {
  readonly home: string;
  readonly away: string;
  /** Goals after extra time (and over both legs), without penalty shoot-outs. */
  readonly score: readonly [home: number, away: number] | null;
  /** How the tie stands or was settled, e.g. "Arsenal 4-3 on pens" or "Leg 1: 2-1". */
  readonly note?: string;
};

export type CupRound = {
  readonly name: string;
  readonly ties: readonly CupTie[];
  /** Set when the round's ties aren't listed (a league phase) but it is known to be over or not. */
  readonly complete?: boolean;
};

/** How far a cup has got this season, round by round, earliest first. */
export type CupProgress = {
  readonly leagueId: number;
  readonly league: string;
  readonly season: number;
  readonly rounds: readonly CupRound[];
};
