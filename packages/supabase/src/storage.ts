/** Where the seed data source keeps the player's own state between visits. */
export type KeyValueStorage = {
  readonly read: (key: string) => string | null;
  readonly write: (key: string, value: string) => void;
};

/** In-memory storage, for tests and server rendering. */
export const createMemoryStorage = (initial: Readonly<Record<string, string>> = {}): KeyValueStorage => {
  const values = new Map(Object.entries(initial));
  return {
    read: (key) => values.get(key) ?? null,
    write: (key, value) => {
      values.set(key, value);
    },
  };
};
