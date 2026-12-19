import { marketMapFor, settlePicks, type MarketFixture, type PlayerPicks } from '@hunch/markets';
import type { Outcome } from '@hunch/types';
import type { ScoringRules } from './group-scoring';
import { divisionWeek } from './progress';
import { weekPoints } from './week-points';

export type FinishedFixture = {
  /** With a kick-off time, points are totalled by week; without one, all together. */
  readonly fixture: MarketFixture & { readonly kickoffAt?: string };
  readonly outcome: Outcome;
};

export type TableRow = {
  readonly playerName: string;
  readonly rank: number;
  /** Picks settled right or wrong. Void picks aren't counted. */
  readonly picks: number;
  readonly right: number;
  readonly points: number;
};

type Totals = {
  picks: number;
  right: number;
  weeks: Map<string, number>;
  /** The different matches the player had picks on, per week. */
  matches: Map<string, Set<string>>;
};

const WEEK_TIME_ZONE = 'Africa/Lagos';

const weekOf = (kickoffAt: string | undefined): string =>
  kickoffAt ? divisionWeek(new Date(kickoffAt), WEEK_TIME_ZONE).start : '';

const flooredTotal = (
  weeks: ReadonlyMap<string, number>,
  matches: ReadonlyMap<string, ReadonlySet<string>>,
): number =>
  [...weeks.entries()].reduce(
    (sum, [week, points]) => sum + weekPoints(points, matches.get(week)?.size ?? 0),
    0,
  );

/**
 * The group table across finished fixtures: points first, then right picks.
 * Players with equal points and right picks keep the order they were first seen.
 */
export const buildTable = (
  finished: readonly FinishedFixture[],
  picksByFixture: (fixtureId: string) => readonly PlayerPicks[],
  rules: ScoringRules = {},
): TableRow[] => {
  const totals = new Map<string, Totals>();
  for (const { fixture, outcome } of finished) {
    const markets = marketMapFor(fixture);
    const week = weekOf(fixture.kickoffAt);
    for (const { playerName, picks } of picksByFixture(fixture.id)) {
      const summary = settlePicks(fixture, outcome, picks);
      const points = summary.picks.reduce((sum, pick) => {
        const category = markets.get(pick.marketKey)?.category;
        const weight = category ? rules[category] : undefined;
        return sum + pick.points * (weight ?? 1);
      }, 0);
      const running = totals.get(playerName) ?? {
        picks: 0,
        right: 0,
        weeks: new Map<string, number>(),
        matches: new Map<string, Set<string>>(),
      };
      running.weeks.set(week, (running.weeks.get(week) ?? 0) + points);
      if (summary.picks.length) {
        running.matches.set(week, (running.matches.get(week) ?? new Set<string>()).add(fixture.id));
      }
      totals.set(playerName, {
        picks: running.picks + summary.counted,
        right: running.right + summary.right,
        weeks: running.weeks,
        matches: running.matches,
      });
    }
  }
  return [...totals.entries()]
    .map(([playerName, { picks, right, weeks, matches }]) => ({
      playerName,
      picks,
      right,
      points: flooredTotal(weeks, matches),
    }))
    .sort((a, b) => b.points - a.points || b.right - a.right)
    .map((row, index) => ({ ...row, rank: index + 1 }));
};

/** Adds points earned outside the matches, such as season predictions, and ranks again. */
export const addBonusPoints = (
  rows: readonly TableRow[],
  bonus: Readonly<Record<string, number>>,
): TableRow[] =>
  rows
    .map((row) => ({ ...row, points: row.points + (bonus[row.playerName] ?? 0) }))
    .sort((a, b) => b.points - a.points || b.right - a.right)
    .map((row, index) => ({ ...row, rank: index + 1 }));

/** The rows a large table shows: the top `limit`, plus the viewer's row if they're further down. */
export const visibleTableRows = (
  rows: readonly TableRow[],
  viewerName: string,
  limit: number,
): TableRow[] => [
  ...rows.slice(0, limit),
  ...rows.slice(limit).filter((row) => row.playerName === viewerName),
];
