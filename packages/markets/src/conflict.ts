import type { Outcome, PickSet } from '@hunch/types';
import { marketMapFor, type MarketFixture } from './catalogue';

/** Highest goals per side per half tried when looking for a scoreline that fits every pick. */
const MAX_GOALS_PER_HALF = 5;

const buildScorelines = (): readonly Outcome[] => {
  const scorelines: Outcome[] = [];
  for (let h1 = 0; h1 <= MAX_GOALS_PER_HALF; h1++)
    for (let a1 = 0; a1 <= MAX_GOALS_PER_HALF; a1++)
      for (let h2 = 0; h2 <= MAX_GOALS_PER_HALF; h2++)
        for (let a2 = 0; a2 <= MAX_GOALS_PER_HALF; a2++) scorelines.push({ h1, a1, h2, a2 });
  return scorelines;
};

const SCORELINES = buildScorelines();

/**
 * Picks on one fixture contradict when no scoreline (by half, up to 5 goals a
 * side each half) can make all of them right. Picks the scoreline alone can't
 * decide (corners, scorers) never cause a contradiction.
 */
export const picksContradict = (fixture: MarketFixture, picks: PickSet): boolean => {
  const markets = marketMapFor(fixture);
  const entries = Object.entries(picks).flatMap(([marketKey, optionKey]) => {
    const market = markets.get(marketKey);
    return market ? [{ market, optionKey }] : [];
  });
  if (!entries.length) return false;

  const fitsEveryPick = (scoreline: Outcome) =>
    entries.every(({ market, optionKey }) => market.settle(scoreline, optionKey) !== false);
  return !SCORELINES.some(fitsEveryPick);
};
