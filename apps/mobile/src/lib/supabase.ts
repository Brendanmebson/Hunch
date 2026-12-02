import { createClient } from '@supabase/supabase-js';
import { HUNCH_DB_SCHEMA, type HunchSupabaseClient } from '@hunch/supabase';
import { appConfig } from './config';
import { secureSessionStorage } from './secure-session-storage';

/** The Supabase client, or null while the app runs on seed data. Same backend and rules as the web app. */
export const supabase: HunchSupabaseClient | null =
  appConfig.dataSource === 'supabase'
    ? createClient(appConfig.supabase.url, appConfig.supabase.publishableKey, {
        db: { schema: HUNCH_DB_SCHEMA },
        auth: { storage: secureSessionStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
      })
    : null;
