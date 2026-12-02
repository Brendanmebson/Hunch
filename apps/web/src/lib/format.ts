import { SEED_TIME_ZONE } from '@hunch/supabase';

/** Kick-off times are shown in West Africa Time, where most players are. */
const TIME_ZONE = SEED_TIME_ZONE;

const kickoffFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
});
const weekdayKickoffFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
});
const shortDayFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  weekday: 'short',
  day: 'numeric',
});
const calendarDateFormat = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE });
const dayFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

/** The calendar date in West Africa Time, YYYY-MM-DD. */
export const watDate = (iso: string): string => calendarDateFormat.format(new Date(iso));

/** "15:00" today, "Sat 15:00" on another day of the matchweek. */
export const formatKickoff = (iso: string): string => {
  const isToday = watDate(iso) === calendarDateFormat.format(new Date());
  return (isToday ? kickoffFormat : weekdayKickoffFormat).format(new Date(iso)).replace(',', '');
};

/** "Sunday 29 November" */
export const formatMatchday = (iso: string): string => dayFormat.format(new Date(iso));

/** "Sunday 29 November" for one day, "Fri 4 – Monday 7 December" for a matchweek. */
export const formatMatchdays = (firstIso: string, lastIso: string): string =>
  watDate(firstIso) === watDate(lastIso)
    ? formatMatchday(firstIso)
    : `${shortDayFormat.format(new Date(firstIso))} – ${formatMatchday(lastIso)}`;

/** 0.746 → 75 */
export const toPercent = (share: number): number => Math.round(share * 100);

export const plural = (count: number, one: string, many = `${one}s`): string =>
  `${count} ${count === 1 ? one : many}`;
