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
