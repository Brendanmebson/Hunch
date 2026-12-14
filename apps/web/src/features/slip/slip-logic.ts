import { BANKER_KEY, MAX_PICKS_PER_MATCH, pickCount } from '@hunch/markets';
import type { PickSet } from '@hunch/types';

export type Drafts = Readonly<Record<string, PickSet>>;

const EMPTY: PickSet = {};

export const samePicks = (a: PickSet, b: PickSet): boolean => {
  const aKeys = Object.keys(a);
  return aKeys.length === Object.keys(b).length && aKeys.every((key) => a[key] === b[key]);
};

/** What the player sees on a match: their unsaved draft if they have one, otherwise their saved picks. */
export const draftFor = (
  drafts: Drafts,
  saved: Readonly<Record<string, PickSet>>,
  fixtureId: string,
): PickSet => drafts[fixtureId] ?? saved[fixtureId] ?? EMPTY;

/** Puts a changed pick set on the slip, or takes the match off it when it's back to what's saved. */
export const withDraft = (
  drafts: Drafts,
  fixtureId: string,
  draft: PickSet,
  saved: PickSet | undefined,
): Drafts => {
  const { [fixtureId]: _previous, ...others } = drafts;
  return samePicks(draft, saved ?? EMPTY) ? others : { ...others, [fixtureId]: draft };
};

/** Drops one market's pick, and the Banker with it if it was on that pick. */
export const removePick = (current: PickSet, marketKey: string): PickSet => {
  const { [marketKey]: _removed, ...others } = current;
  if (others[BANKER_KEY] !== marketKey) return others;
  const { [BANKER_KEY]: _banker, ...picks } = others;
  return picks;
};

/**
 * Tapping an option picks it; tapping the picked option again clears that market.
 * A new market is ignored once the match has its five picks.
 */
export const togglePick = (current: PickSet, marketKey: string, optionKey: string): PickSet => {
  if (current[marketKey] === optionKey) return removePick(current, marketKey);
  if (current[marketKey] === undefined && pickCount(current) >= MAX_PICKS_PER_MATCH) return current;
  return { ...current, [marketKey]: optionKey };
};

/** Makes a pick the match's Banker, or takes the Banker off it. */
export const toggleBanker = (current: PickSet, marketKey: string): PickSet => {
  if (current[BANKER_KEY] !== marketKey) return { ...current, [BANKER_KEY]: marketKey };
  const { [BANKER_KEY]: _banker, ...picks } = current;
  return picks;
};

export const countPicks = (drafts: Drafts, fixtureIds: readonly string[]): number =>
  fixtureIds.reduce((total, fixtureId) => total + pickCount(drafts[fixtureId] ?? EMPTY), 0);
