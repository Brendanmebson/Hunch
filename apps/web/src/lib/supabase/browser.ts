import { createBrowserClient } from '@supabase/ssr';
import { HUNCH_DB_SCHEMA, type HunchSupabaseClient, type SupabaseConnection } from '@hunch/supabase';

let browserClient: HunchSupabaseClient | null = null;

/** One Supabase client per browser tab. Sessions live in cookies so the proxy can read them. */
export const getBrowserSupabase = (connection: SupabaseConnection): HunchSupabaseClient => {
  browserClient ??= createBrowserClient(connection.url, connection.publishableKey, {
    db: { schema: HUNCH_DB_SCHEMA },
  });
  return browserClient;
};
