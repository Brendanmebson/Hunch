import { MAX_PICKS_PER_WEEK, MIN_MATCHES_PER_WEEK, pickCount } from '@hunch/markets';
import type { PickSet } from '@hunch/types';
import { divisionWeek } from './progress';

const WEEK_TIME_ZONE = 'Africa/Lagos';

/** The Monday (as a date) of the week a kick-off falls in. Slips, limits and the spread bonus all work per week. */
export const pickWeekOf = (kickoffAt: string): string =>
  divisionWeek(new Date(kickoffAt), WEEK_TIME_ZONE).start;

export type WeekLoad = {
  /** The week's Monday, as a date. */
  readonly week: string;
  readonly picks: number;
  readonly matches: number;
  readonly isOverLimit: boolean;
  /** Has picks, but on fewer than the minimum number of matches. */
  readonly isTooNarrow: boolean;
};

/** How full each week's slip is: picks and different matches, from the picks that would stand. */
export const weekLoads = (
  kickoffs: Readonly<Record<string, string>>,
  picksByFixture: Readonly<Record<string, PickSet>>,
): WeekLoad[] => {
  const weeks = new Map<string, { picks: number; matches: number }>();
  for (const [fixtureId, picks] of Object.entries(picksByFixture)) {
    const kickoffAt = kickoffs[fixtureId];
    const count = pickCount(picks);
    if (!kickoffAt || count === 0) continue;
    const week = pickWeekOf(kickoffAt);
    const load = weeks.get(week) ?? { picks: 0, matches: 0 };
    weeks.set(week, { picks: load.picks + count, matches: load.matches + 1 });
  }
  return [...weeks.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([week, { picks, matches }]) => ({
      week,
      picks,
      matches,
      isOverLimit: picks > MAX_PICKS_PER_WEEK,
      isTooNarrow: matches < MIN_MATCHES_PER_WEEK,
    }));
};
