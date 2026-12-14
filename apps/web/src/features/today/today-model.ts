import { pickCount, type GroupCallSummary } from '@hunch/markets';
import { isPickWindowOpen } from '@hunch/scoring';
import type { Fixture, Group, PickSet } from '@hunch/types';
import { canSeeGroupCall } from '@/features/calls/visibility';

export type TodaySort = 'strong' | 'kickoff';
export const ALL_LEAGUES = 'all';

export type TodayEntry = {
  readonly fixture: Fixture;
  readonly call: GroupCallSummary | undefined;
  readonly canSeeCall: boolean;
  readonly myPickCount: number;
  /** Past the deadline: the match can be opened but not picked. */
  readonly isClosed: boolean;
};

/** A call counts for less until six people have picked. */
const FULL_CONFIDENCE_PLAYERS = 6;
/** A match needs this many calls to be drawn large. */
const MIN_FEATURED_CALLS = 3;

const rankScore = (entry: TodayEntry): number =>
  entry.canSeeCall && entry.call
    ? entry.call.strength * Math.min(1, entry.call.playerCount / FULL_CONFIDENCE_PLAYERS)
    : -1;

type TodayInput = {
  readonly fixtures: readonly Fixture[];
  readonly calls: ReadonlyMap<string, GroupCallSummary>;
  readonly group: Group;
  readonly myPicks: Readonly<Record<string, PickSet>>;
  readonly league: string;
  readonly sort: TodaySort;
  readonly now: Date;
};

/** Splits the day into matches still to settle and finished ones, and finds the featured call. */
export const buildToday = ({ fixtures, calls, group, myPicks, league, sort, now }: TodayInput) => {
  const entries = fixtures
    .filter((fixture) => league === ALL_LEAGUES || fixture.league === league)
    .map((fixture): TodayEntry => ({
      fixture,
      call: calls.get(fixture.id),
      canSeeCall: canSeeGroupCall(group, fixture, myPicks[fixture.id], now),
      myPickCount: pickCount(myPicks[fixture.id] ?? {}),
      isClosed: !isPickWindowOpen(fixture, now),
    }));
  const upcoming = entries.filter((entry) => entry.fixture.status.kind !== 'finished');
  const finished = entries.filter((entry) => entry.fixture.status.kind === 'finished');
  if (sort === 'strong') upcoming.sort((a, b) => rankScore(b) - rankScore(a));

  const featured = upcoming
    .filter((entry) => entry.canSeeCall && entry.fixture.status.kind === 'scheduled')
    .filter((entry) => (entry.call?.topCalls.length ?? 0) >= MIN_FEATURED_CALLS)
    .sort((a, b) => (b.call?.strength ?? 0) - (a.call?.strength ?? 0))[0];

  return { upcoming, finished, featured, matchCount: entries.length };
};

export const leaguesOf = (fixtures: readonly Fixture[]): string[] => [
  ...new Set(fixtures.map((fixture) => fixture.league)),
];
