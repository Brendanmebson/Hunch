const COUNT_KEY = 'hunch:visits';
const COUNTED_KEY = 'hunch:visit-counted';
const PROMPTED_KEY = 'hunch:reminder-prompted';

/** The reminder question comes up on this visit, once. */
export const REMINDER_PROMPT_VISIT = 3;

/** Counts this visit (once per browser tab, however many pages it opens) and returns the total. */
export const countVisit = (local: Storage, session: Storage): number => {
  const total = Number(local.getItem(COUNT_KEY)) || 0;
  if (session.getItem(COUNTED_KEY)) return total;
  session.setItem(COUNTED_KEY, '1');
  local.setItem(COUNT_KEY, String(total + 1));
  return total + 1;
};

export const isPromptDue = (visits: number, local: Storage): boolean =>
  visits >= REMINDER_PROMPT_VISIT && !local.getItem(PROMPTED_KEY);

export const markPrompted = (local: Storage): void => local.setItem(PROMPTED_KEY, '1');
