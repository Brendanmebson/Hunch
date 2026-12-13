import { marketMapFor, settlePicks, type MarketFixture, type PlayerPicks } from '@hunch/markets';
import type { Outcome } from '@hunch/types';
import type { ScoringRules } from './group-scoring';

export type FinishedFixture = { readonly fixture: MarketFixture; readonly outcome: Outcome };

export type TableRow = {
  readonly playerName: string;
  readonly rank: number;
  /** Picks settled right or wrong. Void picks aren't counted. */
  readonly picks: number;
  readonly right: number;
  readonly points: number;
};

type Totals = { picks: number; right: number; points: number };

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
    for (const { playerName, picks } of picksByFixture(fixture.id)) {
      const summary = settlePicks(fixture, outcome, picks);
      const points = summary.picks.reduce((sum, pick) => {
        const category = markets.get(pick.marketKey)?.category;
        const own = category ? rules[category] : undefined;
        return sum + (pick.verdict && own !== undefined ? own : pick.points);
      }, 0);
      const running = totals.get(playerName) ?? { picks: 0, right: 0, points: 0 };
      totals.set(playerName, {
        picks: running.picks + summary.counted,
        right: running.right + summary.right,
        points: running.points + points,
      });
    }
  }
  return [...totals.entries()]
    .map(([playerName, total]) => ({ playerName, ...total }))
    .sort((a, b) => b.points - a.points || b.right - a.right)
    .map((row, index) => ({ ...row, rank: index + 1 }));
};

/** The rows a large table shows: the top `limit`, plus the viewer's row if they're further down. */
export const visibleTableRows = (
  rows: readonly TableRow[],
  viewerName: string,
  limit: number,
): TableRow[] => [
  ...rows.slice(0, limit),
  ...rows.slice(limit).filter((row) => row.playerName === viewerName),
];
