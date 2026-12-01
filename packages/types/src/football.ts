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
};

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
};

export type Goal = {
  readonly side: Side;
  readonly minute: number;
  readonly scorer: PlayerKey;
  readonly assist: PlayerKey | null;
};

export type CornerRecord = {
  readonly home: number;
  readonly away: number;
  readonly first: Side | 'N';
  readonly raceToFive: Side | 'N';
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
