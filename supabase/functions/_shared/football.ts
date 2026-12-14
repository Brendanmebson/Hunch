import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import {
  cacheKeyPrefix,
  createApiFootballClient,
  createFootballDataClient,
  createFootballSaver,
  createTtlCache,
  prefixedStore,
  withRecording,
} from './hunch.bundle.js';
import { requireEnv } from './http.ts';

/**
 * football-data.org when FOOTBALL_DATA_API_KEY is set: its free plan has the current
 * season. Otherwise API-Football, whose free plan only has old seasons, so it needs a paid key.
 */
const providerClient = () => {
  const footballDataKey = Deno.env.get('FOOTBALL_DATA_API_KEY')?.trim();
  if (footballDataKey) {
    return {
      provider: 'football-data' as const,
      client: createFootballDataClient({ apiKey: footballDataKey }),
    };
  }
  return {
    provider: 'api-football' as const,
    client: createApiFootballClient({ apiKey: requireEnv('FOOTBALL_API_KEY') }),
  };
};

/**
 * The football client the jobs share. Every answer it downloads is saved to the
 * teams, players, standings and team_leagues tables before it's returned.
 */
export const recordingFootballClient = (supabase: SupabaseClient) => {
  const { provider, client } = providerClient();
  return withRecording(client, {
    provider,
    save: createFootballSaver({
      upsert: async (table: string, rows: readonly Record<string, unknown>[], onConflict: string) => {
        const { error } = await supabase.from(table).upsert([...rows], { onConflict });
        if (error) throw new Error(`${table}: ${error.message}`);
      },
    }),
    onError: (error: unknown) => console.error('Saving football data failed', error),
  });
};

/**
 * API answers cached in football_cache, shared with the web server, so the daily quota
 * stretches. Each provider's answers are kept under their own keys.
 */
export const footballCache = (supabase: SupabaseClient) =>
  createTtlCache(
    Date.now,
    prefixedStore(
      {
        read: async (key: string) => {
          const { data } = await supabase
            .from('football_cache')
            .select('value, expires_at')
            .eq('key', key)
            .maybeSingle();
          return data ? { value: data.value, expiresAt: Date.parse(data.expires_at) } : null;
        },
        write: async (key: string, entry: { value: unknown; expiresAt: number }) => {
          await supabase.from('football_cache').upsert({
            key,
            value: entry.value,
            expires_at: new Date(entry.expiresAt).toISOString(),
            updated_at: new Date().toISOString(),
          });
        },
      },
      cacheKeyPrefix(providerClient().provider),
    ),
  );
