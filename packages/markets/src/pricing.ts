import { marketsFor, type MarketFixture } from './catalogue';
import { seededRandom } from './random';
import { simulateBelief } from './simulate';

/**
 * What a pick is worth. The less likely it is, the more it wins; every miss costs the same.
 * Chances come from the match model, with a fixed seed so the app and settlement always agree.
 */
export const MISS_POINTS = 10;
/** Added to the fair price, so a fairly priced pick still gains a little on average. */
const PLAY_BONUS = 3;
export const MAX_WIN_POINTS = 150;
const SAMPLES = 2000;
const SEED = 20261214;
const MAX_CACHED_PRICE_LISTS = 200;

export type PickTag = 'Safe' | 'Toss-up' | 'Bold' | 'Long shot';

export type Price = {
  /** Chance the pick comes in, 0–1. Void results aren't counted. */
  readonly chance: number;
  /** Points for a right pick. */
  readonly points: number;
  readonly tag: PickTag;
};

export const tagFor = (chance: number): PickTag => {
  if (chance >= 0.65) return 'Safe';
  if (chance >= 0.35) return 'Toss-up';
  return chance >= 0.15 ? 'Bold' : 'Long shot';
};

export const winPoints = (chance: number): number =>
  chance <= 0
    ? MAX_WIN_POINTS
    : Math.min(MAX_WIN_POINTS, Math.round((MISS_POINTS * (1 - chance)) / chance) + PLAY_BONUS);

const priceOf = (chance: number): Price => ({ chance, points: winPoints(chance), tag: tagFor(chance) });

export type PriceList = (marketKey: string, optionKey: string) => Price;

const simulatePrices = (homeRate: number, awayRate: number, isCup: boolean): PriceList => {
  // Option keys don't depend on team names or squads, so one stand-in fixture prices them all.
  const fixture = {
    id: `price-${isCup}`,
    home: { name: 'Home', colour: '' },
    away: { name: 'Away', colour: '' },
    isCup,
    homeRate,
    awayRate,
  };
  const options = marketsFor(fixture).flatMap((market) =>
    market.options.map((option) => ({
      key: `${market.key}|${option.key}`,
      settle: market.settle,
      optionKey: option.key,
      right: 0,
      decided: 0,
    })),
  );
  const random = seededRandom(SEED);
  for (let sample = 0; sample < SAMPLES; sample++) {
    const outcome = simulateBelief(fixture, random);
    for (const option of options) {
      const verdict = option.settle(outcome, option.optionKey);
      if (verdict === null) continue;
      option.decided++;
      if (verdict) option.right++;
    }
  }
  const prices = new Map(
    options.map((option) => [option.key, priceOf(option.decided ? option.right / option.decided : 0)]),
  );
  const unseen = priceOf(0);
  return (marketKey, optionKey) => prices.get(`${marketKey}|${optionKey}`) ?? unseen;
};

const cache = new Map<string, PriceList>();

/** The price of every option on a fixture. Depends only on the two scoring rates and cup or league. */
export const pricesFor = (fixture: MarketFixture): PriceList => {
  const key = `${fixture.homeRate}|${fixture.awayRate}|${fixture.isCup}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const prices = simulatePrices(fixture.homeRate, fixture.awayRate, fixture.isCup);
  if (cache.size >= MAX_CACHED_PRICE_LISTS) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) cache.delete(oldestKey);
  }
  cache.set(key, prices);
  return prices;
};
