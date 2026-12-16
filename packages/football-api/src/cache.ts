type Entry = { readonly expiresAt: number; readonly value: Promise<unknown> };

/** Bounded so a long-running server can't grow without limit. */
const MAX_ENTRIES = 1000;

/** A stored answer. Read back even after it expires, as a fallback when the API fails. */
export type StoredEntry = { readonly value: unknown; readonly expiresAt: number };

/**
 * Where answers are kept between server restarts and across server instances,
 * so an answer fetched once is reused until it expires instead of asked for again.
 */
export type CacheStore = {
  readonly read: (key: string) => Promise<StoredEntry | null>;
  readonly write: (key: string, entry: StoredEntry) => Promise<void>;
};

/**
 * A two-level cache: memory first, then the optional store, then the API. It
 * shares one request between concurrent callers and, when a refresh fails
 * (quota, outage), serves the last good answer it has.
 */
export const createTtlCache = (now: () => number = Date.now, store: CacheStore | null = null) => {
  const entries = new Map<string, Entry>();
  const lastGood = new Map<string, unknown>();

  const remember = (key: string, entry: Entry) => {
    entries.delete(key);
    if (entries.size >= MAX_ENTRIES) {
      const oldest = entries.keys().next().value;
      if (oldest !== undefined) {
        entries.delete(oldest);
        lastGood.delete(oldest);
      }
    }
    entries.set(key, entry);
  };

  /** A broken store slows things down but never breaks a request. */
  const readStore = (key: string) => store?.read(key).catch(() => null) ?? Promise.resolve(null);
  const writeStore = (key: string, entry: StoredEntry) => store?.write(key, entry).catch(() => undefined);

  /** `ttlMs` sees the loaded value, so finished matches can be kept longer than live ones. */
  const get = <T>(key: string, ttlMs: (value: T) => number, load: () => Promise<T>): Promise<T> => {
    const cached = entries.get(key);
    // Each key is only ever stored with the T its caller loaded.
    if (cached && cached.expiresAt > now()) return cached.value as Promise<T>;

    const settle = (value: T, expiresAt: number): T => {
      lastGood.set(key, value);
      remember(key, { expiresAt, value: Promise.resolve(value) });
      return value;
    };

    const value = (async () => {
      const stored = await readStore(key);
      if (stored && stored.expiresAt > now()) return settle(stored.value as T, stored.expiresAt);
      try {
        const loaded = await load();
        const expiresAt = now() + ttlMs(loaded);
        void writeStore(key, { value: loaded, expiresAt });
        return settle(loaded, expiresAt);
      } catch (error) {
        entries.delete(key);
        if (lastGood.has(key)) return lastGood.get(key) as T;
        if (stored) return stored.value as T;
        throw error;
      }
    })();
    remember(key, { expiresAt: Number.POSITIVE_INFINITY, value });
    return value;
  };

  return { get };
};

export type TtlCache = ReturnType<typeof createTtlCache>;

/**
 * The same store with every key prefixed, so two providers' answers never mix:
 * team 42 in one provider is a different club in the other.
 */
export const prefixedStore = (store: CacheStore, prefix: string): CacheStore => ({
  read: (key) => store.read(`${prefix}${key}`),
  write: (key, entry) => store.write(`${prefix}${key}`, entry),
});

/**
 * API-Football keeps the bare keys it has always used; other providers get a prefix.
 * 'hybrid' (football-data plus API-Football) has its own, since its day lists hold more.
 */
export const cacheKeyPrefix = (provider: 'api-football' | 'football-data' | 'hybrid'): string =>
  provider === 'api-football' ? '' : `${provider}:`;
