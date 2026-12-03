import { isPickWindowOpen, pickDeadline } from '@hunch/scoring';
import type { Fixture, PickSet } from '@hunch/types';

/** How far ahead a closing match counts as "soon". */
export const CLOSING_SOON_MS = 3 * 60 * 60 * 1000;

export type ClosingSoon = {
  readonly fixture: Fixture;
  readonly deadline: string;
  readonly minutesLeft: number;
  /** Other open matches the player hasn't picked, after this one. */
  readonly othersUnpicked: number;
};

const hasPicks = (picks: PickSet | undefined): boolean => Boolean(picks && Object.keys(picks).length);

/**
 * The next match that closes within the window and that the player hasn't called.
 * Null when every match closing soon has picks, so the nudge only shows when it's true.
 */
export const closingSoon = (
  fixtures: readonly Fixture[],
  myPicks: Readonly<Record<string, PickSet>>,
  now: Date,
  windowMs = CLOSING_SOON_MS,
): ClosingSoon | null => {
  const unpicked = fixtures
    .filter((fixture) => isPickWindowOpen(fixture, now) && !hasPicks(myPicks[fixture.id]))
    .toSorted((a, b) => Date.parse(pickDeadline(a)) - Date.parse(pickDeadline(b)));
  const next = unpicked[0];
  if (!next) return null;
  const deadline = pickDeadline(next);
  const msLeft = Date.parse(deadline) - now.getTime();
  if (msLeft > windowMs) return null;
  return {
    fixture: next,
    deadline,
    minutesLeft: Math.max(1, Math.ceil(msLeft / 60_000)),
    othersUnpicked: unpicked.length - 1,
  };
};

/** "42 min", "2 h 5 min". */
export const formatMinutesLeft = (minutes: number): string => {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
};
