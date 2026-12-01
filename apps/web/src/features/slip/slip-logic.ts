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

/** Tapping an option picks it; tapping the picked option again clears that market. */
export const togglePick = (current: PickSet, marketKey: string, optionKey: string): PickSet => {
  if (current[marketKey] !== optionKey) return { ...current, [marketKey]: optionKey };
  const { [marketKey]: _cleared, ...others } = current;
  return others;
};

export const removePick = (current: PickSet, marketKey: string): PickSet => {
  const { [marketKey]: _removed, ...others } = current;
  return others;
};

export const countPicks = (drafts: Drafts, fixtureIds: readonly string[]): number =>
  fixtureIds.reduce((total, fixtureId) => total + Object.keys(drafts[fixtureId] ?? EMPTY).length, 0);
