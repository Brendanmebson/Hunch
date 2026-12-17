import type { ApiFixtureItem, ApiStanding } from './api-types';
import { hunchLeagueOf } from './leagues';

/** How many matches a matchweek offers. */
export const SELECTION_LIMITS = {
  perLeague: 2,
  total: 10,
} as const;

export type SelectionLimits = { readonly perLeague: number; readonly total: number };

/** What a cup tie scores without a table: knockout football is usually worth a look. */
const CUP_SCORE = 0.7;
/** League matches with no table yet (first weeks of a season) sit mid-pack. */
const UNKNOWN_SCORE = 0.5;
/** How much a close contest adds on top of the clubs' standing. */
const CLOSENESS_WEIGHT = 0.25;

/** 1 for the leaders, 0 for the bottom club. */
const standingOf = (rank: number, size: number): number => (size > 1 ? 1 - (rank - 1) / (size - 1) : 1);

/**
 * How much a match is worth offering, 0–1.25: the two clubs' average league
 * standing, plus a bonus when they're close in the table.
 */
export const matchInterest = (item: ApiFixtureItem, table: readonly ApiStanding[] | null): number => {
  if (hunchLeagueOf(item.league.id)?.isCup) return CUP_SCORE;
  const home = table?.find((row) => row.team.id === item.teams.home.id);
  const away = table?.find((row) => row.team.id === item.teams.away.id);
  if (!table || !home || !away) return UNKNOWN_SCORE;
  const size = table.length;
  const strength = (standingOf(home.rank, size) + standingOf(away.rank, size)) / 2;
  const closeness = 1 - Math.abs(home.rank - away.rank) / size;
  return strength + CLOSENESS_WEIGHT * closeness;
};

export type Candidate = { readonly item: ApiFixtureItem; readonly interest: number };

const byInterest = (a: Candidate, b: Candidate): number =>
  b.interest - a.interest || a.item.fixture.id - b.item.fixture.id;

/** The Champions League and Europa League count as main competitions; every other cup only fills spare places. */
const MAIN_CUP_IDS: ReadonlySet<number> = new Set([2, 3]);

const isFiller = (candidate: Candidate): boolean =>
  !MAIN_CUP_IDS.has(candidate.item.league.id) && hunchLeagueOf(candidate.item.league.id)?.isCup === true;

/**
 * Picks the matchweek's matches: the main leagues (and the Champions League) first,
 * then cups and internationals into whatever places are left, so they show up when
 * the leagues aren't playing. Returns API-Football fixture ids.
 */
export const selectMatches = (
  candidates: readonly Candidate[],
  limits: SelectionLimits = SELECTION_LIMITS,
): readonly number[] => {
  const main = pickByRound(candidates.filter((candidate) => !isFiller(candidate)), limits);
  const spare = { ...limits, total: limits.total - main.length };
  const fillers = spare.total > 0 ? pickByRound(candidates.filter(isFiller), spare) : [];
  return [...main, ...fillers].map((candidate) => candidate.item.fixture.id);
};

/** Rounds go league by league, so every league gets its best match before any gets a second. */
const pickByRound = (candidates: readonly Candidate[], limits: SelectionLimits): readonly Candidate[] => {
  const byLeague = new Map<number, Candidate[]>();
  for (const candidate of candidates) {
    const leagueId = candidate.item.league.id;
    byLeague.set(leagueId, [...(byLeague.get(leagueId) ?? []), candidate]);
  }
  const queues = [...byLeague.values()].map((queue) => queue.toSorted(byInterest));

  const chosen: Candidate[] = [];
  for (let round = 0; round < limits.perLeague; round++) {
    const roundPicks = queues.flatMap((queue) => queue[round] ?? []).toSorted(byInterest);
    chosen.push(...roundPicks.slice(0, limits.total - chosen.length));
  }
  return chosen;
};
