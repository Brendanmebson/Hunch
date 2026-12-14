import type { SeasonLeague } from '@hunch/types';

const DAY_MS = 86_400_000;

const dayFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  timeZone: 'Africa/Lagos',
});
const timeFormat = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Africa/Lagos',
});

/** "4 January, 12am" */
export const closesLabel = (closesAt: string): string => {
  const moment = new Date(closesAt);
  const time = timeFormat.format(moment).replace(':00', '').replace(/\s/g, '').toLowerCase();
  return `${dayFormat.format(moment)}, ${time}`;
};

export type SeasonStatus =
  | { readonly isClosed: true }
  | { readonly isClosed: false; readonly closesAt: string; readonly daysLeft: number };

/** Open while any league still takes predictions, counting down to the first to close. */
export const seasonStatus = (leagues: readonly SeasonLeague[], now: number): SeasonStatus => {
  const [next] = leagues
    .map((league) => league.closesAt)
    .filter((closesAt) => Date.parse(closesAt) > now)
    .sort((a, b) => Date.parse(a) - Date.parse(b));
  if (!next) return { isClosed: true };
  return { isClosed: false, closesAt: next, daysLeft: Math.ceil((Date.parse(next) - now) / DAY_MS) };
};
