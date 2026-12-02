import 'server-only';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { CacheStore, StoredEntry } from '@hunch/football-api';
import { HUNCH_DB_SCHEMA } from '@hunch/supabase';
import { createClient } from '@supabase/supabase-js';

const isStoredEntry = (value: unknown): value is StoredEntry =>
  typeof value === 'object' &&
  value !== null &&
  'value' in value &&
  'expiresAt' in value &&
  typeof value.expiresAt === 'number';

/**
 * The football_cache table (supabase/migrations/…_football_cache.sql). Shared by
 * every server instance, so an answer one instance fetched is reused by all.
 */
export const createSupabaseCacheStore = (url: string, serviceRoleKey: string): CacheStore => {
  const supabase = createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
    db: { schema: HUNCH_DB_SCHEMA },
  });
  return {
    read: async (key) => {
      const { data, error } = await supabase
        .from('football_cache')
        .select('value, expires_at')
        .eq('key', key)
        .maybeSingle<{ value: unknown; expires_at: string }>();
      if (error) throw error;
      return data ? { value: data.value, expiresAt: Date.parse(data.expires_at) } : null;
    },
    write: async (key, entry) => {
      const { error } = await supabase.from('football_cache').upsert({
        key,
        value: entry.value,
        expires_at: new Date(entry.expiresAt).toISOString(),
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
    },
  };
};

/**
 * One JSON file per answer, for development before the database exists. On hosts
 * with a read-only disk the writes fail quietly and only the memory cache works.
 */
export const createFileCacheStore = (directory: string): CacheStore => {
  const fileOf = (key: string) => path.join(directory, `${encodeURIComponent(key)}.json`);
  return {
    read: async (key) => {
      const text = await readFile(fileOf(key), 'utf8').catch(() => null);
      if (text === null) return null;
      const parsed: unknown = JSON.parse(text);
      return isStoredEntry(parsed) ? parsed : null;
    },
    write: async (key, entry) => {
      await mkdir(directory, { recursive: true });
      // Write then rename, so a reader never sees half a file.
      const temporary = `${fileOf(key)}.${process.pid}.tmp`;
      await writeFile(temporary, JSON.stringify(entry));
      await rename(temporary, fileOf(key));
    },
  };
};
