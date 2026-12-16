/**
 * The parts of API-Football v3 responses Hunch reads. Field names match the API.
 * Docs: https://www.api-football.com/documentation-v3
 */

type Nullable<T> = T | null;

export type ApiTeamRef = { readonly id: number; readonly name: string; readonly logo: string };

export type ApiGoals = { readonly home: Nullable<number>; readonly away: Nullable<number> };

export type ApiFixtureItem = {
  readonly fixture: {
    readonly id: number;
    /** ISO 8601 with offset, in the timezone the request asked for. */
    readonly date: string;
    readonly status: { readonly short: string; readonly elapsed: Nullable<number> };
  };
  readonly league: {
    readonly id: number;
    readonly name: string;
    readonly season: number;
    /** "Quarter-finals", "3rd Round", "League Stage - 4"… Not every provider sends one. */
    readonly round?: string;
  };
  readonly teams: {
    readonly home: ApiTeamRef & { readonly winner: Nullable<boolean> };
    readonly away: ApiTeamRef & { readonly winner: Nullable<boolean> };
  };
  readonly goals: ApiGoals;
  readonly score: {
    readonly halftime: ApiGoals;
    readonly fulltime: ApiGoals;
    readonly extratime: ApiGoals;
    readonly penalty: ApiGoals;
  };
};

export type ApiEvent = {
  readonly time: { readonly elapsed: number; readonly extra: Nullable<number> };
  readonly team: { readonly id: number };
  readonly player: { readonly id: Nullable<number>; readonly name: Nullable<string> };
  readonly assist: { readonly id: Nullable<number>; readonly name: Nullable<string> };
  /** "Goal", "Card", "subst" or "Var". */
  readonly type: string;
  /** "Normal Goal", "Own Goal", "Penalty", "Missed Penalty", "Yellow Card", "Red Card", … */
  readonly detail: string;
};

export type ApiTeamStatistics = {
  readonly team: { readonly id: number };
  readonly statistics: readonly { readonly type: string; readonly value: Nullable<number | string> }[];
};

export type ApiPlayerMatchStats = {
  readonly team: { readonly id: number };
  readonly players: readonly {
    readonly player: { readonly id: number };
    readonly statistics: readonly { readonly shots: { readonly on: Nullable<number> } }[];
  }[];
};

/** /fixtures?id=… returns the fixture with its events, statistics and player stats. */
export type ApiFixtureDetail = ApiFixtureItem & {
  readonly events?: readonly ApiEvent[];
  readonly statistics?: readonly ApiTeamStatistics[];
  readonly players?: readonly ApiPlayerMatchStats[];
};

export type ApiSquadPlayer = {
  readonly id: number;
  readonly name: string;
  readonly number: Nullable<number>;
  /** "Goalkeeper", "Defender", "Midfielder" or "Attacker". */
  readonly position: string;
  readonly photo: string;
};

export type ApiSquad = { readonly team: ApiTeamRef; readonly players: readonly ApiSquadPlayer[] };

export type ApiRecord = {
  readonly played: number;
  readonly win: number;
  readonly draw: number;
  readonly lose: number;
  readonly goals: { readonly for: number; readonly against: number };
};

export type ApiStanding = {
  readonly rank: number;
  readonly team: ApiTeamRef;
  readonly points: number;
  readonly goalsDiff: number;
  readonly all: ApiRecord;
  readonly home: ApiRecord;
  readonly away: ApiRecord;
};

export type ApiStandingsItem = {
  readonly league: { readonly id: number; readonly standings: readonly (readonly ApiStanding[])[] };
};

/** /teams?league=…&season=… returns each club with its home ground. */
export type ApiTeamInfo = {
  readonly team: ApiTeamRef & {
    readonly code: Nullable<string>;
    readonly country: Nullable<string>;
    readonly founded: Nullable<number>;
  };
  readonly venue: {
    readonly name: Nullable<string>;
    readonly city: Nullable<string>;
    readonly capacity: Nullable<number>;
  };
};

/** Every response is wrapped like this. Errors come back with HTTP 200, as an array or an object. */
export type ApiEnvelope<T> = {
  readonly errors: readonly unknown[] | Readonly<Record<string, string>>;
  readonly response: readonly T[];
};
