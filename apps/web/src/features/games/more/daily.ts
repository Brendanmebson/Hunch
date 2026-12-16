/** Today's date in Lagos, the app's clock: the day every daily game turns over. */
export const lagosDate = (): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(new Date());

export const dayNumber = (date: string): number => Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);

/** The same entry of a list for everyone on a date, walking the whole list before it repeats. */
export const dailyPick = <T>(items: readonly T[], date: string, salt: number): T => {
  const index = (((dayNumber(date) * 7919 + salt) % items.length) + items.length) % items.length;
  return items[index] as T;
};
