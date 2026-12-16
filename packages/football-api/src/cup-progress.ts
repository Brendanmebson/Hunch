import type { CupProgress, CupRound, CupTie } from '@hunch/types';
import type { ApiFixtureItem } from './api-types';

const FINISHED = new Set(['FT', 'AET', 'PEN']);
/** Rounds of a league phase or group stage: a table decides them, so their matches aren't listed as ties. */
const LEAGUE_PHASE = /league stage|group stage|regular season/i;
const LEAGUE_PHASE_NAME = 'League phase';

const groupBy = <T, K>(items: readonly T[], keyOf: (item: T) => K): Map<K, T[]> => {
  const groups = new Map<K, T[]>();
  for (const item of items) groups.set(keyOf(item), [...(groups.get(keyOf(item)) ?? []), item]);
  return groups;
};

const isFinished = (item: ApiFixtureItem) => FINISHED.has(item.fixture.status.short);
const time = (item: ApiFixtureItem) => Date.parse(item.fixture.date);
const earliest = (items: readonly ApiFixtureItem[]) => Math.min(...items.map(time));

/** Goals in the match, extra time included, shoot-out excluded. */
const goalsOf = (item: ApiFixtureItem): readonly [number, number] => [
  (item.score.fulltime.home ?? item.goals.home ?? 0) + (item.score.extratime.home ?? 0),
  (item.score.fulltime.away ?? item.goals.away ?? 0) + (item.score.extratime.away ?? 0),
];

/** Both legs of a pairing (or the one match) as a single tie, from the first leg's home side. */
const toTie = (legs: readonly ApiFixtureItem[]): CupTie => {
  const sorted = legs.toSorted((a, b) => time(a) - time(b));
  const first = sorted[0];
  const last = sorted.at(-1);
  if (!first || !last) throw new Error('A tie needs at least one match');
  const homeId = first.teams.home.id;
  const home = first.teams.home.name;
  const away = first.teams.away.name;
  const played = sorted.filter(isFinished);

  const goalsForTie = (item: ApiFixtureItem): readonly [number, number] => {
    const [h, a] = goalsOf(item);
    return item.teams.home.id === homeId ? [h, a] : [a, h];
  };
  const total = played.map(goalsForTie).reduce<readonly [number, number]>(
    ([h, a], [lh, la]) => [h + lh, a + la],
    [0, 0],
  );

  if (played.length < sorted.length) {
    const [legHome, legAway] = played[0] ? goalsForTie(played[0]) : [0, 0];
    return played.length > 0 ? { home, away, score: null, note: `Leg 1: ${legHome}-${legAway}` } : { home, away, score: null };
  }

  const shootout = last.score.penalty;
  if (total[0] !== total[1] || shootout.home === null || shootout.away === null) {
    return { home, away, score: total };
  }
  const homeIsLastHome = last.teams.home.id === homeId;
  const [tieHomePens, tieAwayPens] = homeIsLastHome
    ? [shootout.home, shootout.away]
    : [shootout.away, shootout.home];
  const homeWon = tieHomePens > tieAwayPens;
  const [winnerPens, loserPens] = homeWon ? [tieHomePens, tieAwayPens] : [tieAwayPens, tieHomePens];
  return { home, away, score: total, note: `${homeWon ? home : away} ${winnerPens}-${loserPens} on pens` };
};

const pairingKey = (item: ApiFixtureItem) =>
  [item.teams.home.id, item.teams.away.id].toSorted((a, b) => a - b).join('-');

const toRound = (name: string, items: readonly ApiFixtureItem[]): CupRound => {
  if (LEAGUE_PHASE.test(items[0]?.league.round ?? '')) {
    return { name: LEAGUE_PHASE_NAME, ties: [], complete: items.every(isFinished) };
  }
  const pairings = groupBy(items, pairingKey);
  const ties = [...pairings.values()]
    .toSorted((a, b) => earliest(a) - earliest(b))
    .map(toTie);
  return { name, ties };
};

/**
 * A cup's season as rounds of ties, earliest round first. Matches without a round
 * name are left out. Group and league phases collapse into one round with no ties.
 */
export const toCupProgress = (
  leagueId: number,
  league: string,
  season: number,
  fixtures: readonly ApiFixtureItem[],
): CupProgress => {
  const named = fixtures.filter((item) => item.league.round);
  const byRound = groupBy(named, (item) =>
    LEAGUE_PHASE.test(item.league.round ?? '') ? LEAGUE_PHASE_NAME : (item.league.round ?? ''),
  );
  const rounds = [...byRound.entries()]
    .toSorted(([, a], [, b]) => earliest(a) - earliest(b))
    .map(([name, items]) => toRound(name, items));
  return { leagueId, league, season, rounds };
};
