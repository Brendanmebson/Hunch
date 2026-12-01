import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import type { SupabaseConnection } from '@hunch/supabase';

/** A Supabase client for route handlers and server components, reading the session cookies. */
export const createServerSupabase = async (connection: SupabaseConnection): Promise<SupabaseClient> => {
  const cookieStore = await cookies();
  return createServerClient(connection.url, connection.publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
        } catch {
          // Server components can't set cookies. The proxy refreshes the session on every request instead.
        }
      },
    },
  });
};
