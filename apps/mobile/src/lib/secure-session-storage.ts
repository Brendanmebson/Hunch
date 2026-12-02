import * as SecureStore from 'expo-secure-store';

/** SecureStore refuses values over about 2 KB; Supabase sessions are bigger, so they're stored in chunks. */
const CHUNK_SIZE = 1800;
const countKey = (key: string) => `${key}.chunks`;
const chunkKey = (key: string, index: number) => `${key}.${index}`;

/** The session lives in the iOS Keychain / Android Keystore, never in plain storage. */
export const secureSessionStorage = {
  getItem: async (key: string): Promise<string | null> => {
    const count = Number(await SecureStore.getItemAsync(countKey(key)));
    if (!count) return null;
    const chunks = await Promise.all(Array.from({ length: count }, (_, index) => SecureStore.getItemAsync(chunkKey(key, index))));
    return chunks.every((chunk) => chunk !== null) ? chunks.join('') : null;
  },
  setItem: async (key: string, value: string): Promise<void> => {
    const chunks = value.match(new RegExp(`.{1,${CHUNK_SIZE}}`, 'gs')) ?? [];
    await Promise.all(chunks.map((chunk, index) => SecureStore.setItemAsync(chunkKey(key, index), chunk)));
    await SecureStore.setItemAsync(countKey(key), String(chunks.length));
  },
  removeItem: async (key: string): Promise<void> => {
    const count = Number(await SecureStore.getItemAsync(countKey(key)));
    await Promise.all(Array.from({ length: count }, (_, index) => SecureStore.deleteItemAsync(chunkKey(key, index))));
    await SecureStore.deleteItemAsync(countKey(key));
  },
};
