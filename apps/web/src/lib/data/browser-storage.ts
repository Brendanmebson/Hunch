import { createMemoryStorage, type KeyValueStorage } from '@hunch/supabase';

/** localStorage in the browser; a throwaway in-memory store during server rendering. */
export const createBrowserStorage = (): KeyValueStorage => {
  if (typeof window === 'undefined') return createMemoryStorage();
  return {
    read: (key) => window.localStorage.getItem(key),
    write: (key, value) => window.localStorage.setItem(key, value),
  };
};
