import { SEED_TIME_ZONE } from '@hunch/supabase';

/** Kick-off times are shown in West Africa Time, where most players are. */
const TIME_ZONE = SEED_TIME_ZONE;

const kickoffFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
});
const dayFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

/** "15:00" */
export const formatKickoff = (iso: string): string => kickoffFormat.format(new Date(iso));

/** "Sunday 29 November" */
export const formatMatchday = (iso: string): string => dayFormat.format(new Date(iso));

/** 0.746 → 75 */
export const toPercent = (share: number): number => Math.round(share * 100);

export const plural = (count: number, one: string, many = `${one}s`): string =>
  `${count} ${count === 1 ? one : many}`;
