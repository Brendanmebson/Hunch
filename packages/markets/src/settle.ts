import type { Outcome, PickSet, Verdict } from '@hunch/types';
import { marketMapFor, type MarketFixture } from './catalogue';
import { MISS_POINTS, pricesFor } from './pricing';
import { BANKER_KEY, BANKER_MULTIPLIER, pickEntries } from './slip-rules';

export type SettledPick = {
  readonly marketKey: string;
  readonly optionKey: string;
  /** null means void: the pick doesn't count either way. */
  readonly verdict: Verdict;
  /** Positive when right, negative when wrong, zero when void. */
  readonly points: number;
  readonly isBanker: boolean;
};

export type SettlementSummary = {
  readonly points: number;
  readonly right: number;
  /** Picks that were settled right or wrong. Void picks aren't counted. */
  readonly counted: number;
  readonly picks: readonly SettledPick[];
};

/** Marks each pick right, wrong or void against the full-time outcome and totals the points. */
export const settlePicks = (fixture: MarketFixture, outcome: Outcome, picks: PickSet): SettlementSummary => {
  const markets = marketMapFor(fixture);
  const prices = pricesFor(fixture);
  const settled = pickEntries(picks).flatMap(([marketKey, optionKey]): SettledPick[] => {
    const market = markets.get(marketKey);
    if (!market) return [];
    const verdict = market.settle(outcome, optionKey);
    const isBanker = picks[BANKER_KEY] === marketKey;
    const stake = isBanker ? BANKER_MULTIPLIER : 1;
    const base = verdict === null ? 0 : verdict ? prices(marketKey, optionKey).points : -MISS_POINTS;
    return [{ marketKey, optionKey, verdict, points: base * stake, isBanker }];
  });
  const decided = settled.filter((pick) => pick.verdict !== null);
  return {
    points: decided.reduce((sum, pick) => sum + pick.points, 0),
    right: decided.filter((pick) => pick.verdict === true).length,
    counted: decided.length,
    picks: settled,
  };
};
