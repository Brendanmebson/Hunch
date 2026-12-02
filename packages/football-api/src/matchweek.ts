/**
 * Hunch's matchweeks: a weekend block, Friday to Monday, and a midweek block,
 * Tuesday to Thursday, in the app's time zone. Most leagues play inside one of
 * the two, so each block gets its own selection of matches.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** Days back to the block's first day, by weekday (0 = Sunday). */
const DAYS_SINCE_START = [2, 3, 0, 1, 2, 0, 1] as const;
/** Days in the block that starts on that weekday: Fri–Mon is 4, Tue–Thu is 3. */
const WEEKEND_LENGTH = 4;
const MIDWEEK_LENGTH = 3;

export type Matchweek = {
  /** Calendar dates (YYYY-MM-DD) in the block, first to last. */
  readonly dates: readonly string[];
};

const calendarDate = (instant: Date, timeZone: string): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    instant,
  );

/** Calendar arithmetic on YYYY-MM-DD strings, done at UTC noon so DST can't shift the date. */
const addDays = (date: string, days: number): string =>
  new Date(Date.parse(`${date}T12:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

const weekdayOf = (date: string): number => new Date(`${date}T12:00:00Z`).getUTCDay();

export const matchweekOf = (instant: Date, timeZone: string): Matchweek => {
  const today = calendarDate(instant, timeZone);
  const start = addDays(today, -(DAYS_SINCE_START[weekdayOf(today)] ?? 0));
  const length = weekdayOf(start) === 5 ? WEEKEND_LENGTH : MIDWEEK_LENGTH;
  return { dates: Array.from({ length }, (_, offset) => addDays(start, offset)) };
};

export const todayIn = calendarDate;
