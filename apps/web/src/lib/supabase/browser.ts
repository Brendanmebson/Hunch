import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { SupabaseConnection } from '@hunch/supabase';

let browserClient: SupabaseClient | null = null;

/** One Supabase client per browser tab. Sessions live in cookies so the proxy can read them. */
export const getBrowserSupabase = (connection: SupabaseConnection): SupabaseClient => {
  browserClient ??= createBrowserClient(connection.url, connection.publishableKey);
  return browserClient;
};
