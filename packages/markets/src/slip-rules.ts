import type { PickSet } from '@hunch/types';

export const MAX_PICKS_PER_MATCH = 5;

/**
 * The Banker is kept inside the pick set, under this key, with the chosen market as its value.
 * It doubles what that pick wins and what it loses. One per match.
 */
export const BANKER_KEY = 'banker';
export const BANKER_MULTIPLIER = 2;

/** The picks themselves, without the Banker entry. */
export const pickEntries = (picks: PickSet): [marketKey: string, optionKey: string][] =>
  Object.entries(picks).filter(([key]) => key !== BANKER_KEY);

export const pickCount = (picks: PickSet): number => pickEntries(picks).length;

export const hasTooManyPicks = (picks: PickSet): boolean => pickCount(picks) > MAX_PICKS_PER_MATCH;

/** A week's slip holds at most this many picks, across all its matches. */
export const MAX_PICKS_PER_WEEK = 30;
/** A week's slip only counts once it covers this many different matches. */
export const MIN_MATCHES_PER_WEEK = 3;

/**
 * The spread bonus: the more different matches a week's slip covers, the more its winnings
 * are multiplied. Piling picks onto a few matches earns nothing extra.
 */
export const SPREAD_TIERS = [
  { matches: 3, multiplier: 1 },
  { matches: 4, multiplier: 1.1 },
  { matches: 5, multiplier: 1.25 },
  { matches: 6, multiplier: 1.4 },
  { matches: 8, multiplier: 1.6 },
  { matches: 10, multiplier: 2 },
] as const;

export const spreadMultiplier = (matches: number): number =>
  SPREAD_TIERS.reduce((best, tier) => (matches >= tier.matches ? tier.multiplier : best), 1);

/** The next tier up from `matches`, or null at the top. */
export const nextSpreadTier = (matches: number) =>
  SPREAD_TIERS.find((tier) => tier.matches > Math.max(matches, MIN_MATCHES_PER_WEEK - 1)) ?? null;
