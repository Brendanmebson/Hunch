'use client';

const STORAGE_KEY = 'hunch-today-query';

/** Today's league filter and sort, so "Back to today" returns to the same view. */
export const rememberTodayQuery = (query: string): void => {
  window.sessionStorage.setItem(STORAGE_KEY, query);
};

export const todayHref = (): string => {
  const query = typeof window === 'undefined' ? null : window.sessionStorage.getItem(STORAGE_KEY);
  return query ? `/today?${query}` : '/today';
};
