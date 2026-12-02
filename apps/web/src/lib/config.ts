import { readConfig } from '@hunch/supabase';

/**
 * The app's config, read once. Next only inlines NEXT_PUBLIC_ variables that
 * are written out in full, so each one is listed by name.
 */
export const appConfig = readConfig({
  NEXT_PUBLIC_HUNCH_DATA_SOURCE: process.env.NEXT_PUBLIC_HUNCH_DATA_SOURCE,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_HUNCH_PAYMENTS_ENABLED: process.env.NEXT_PUBLIC_HUNCH_PAYMENTS_ENABLED,
  NEXT_PUBLIC_HUNCH_FOOTBALL_API_ENABLED: process.env.NEXT_PUBLIC_HUNCH_FOOTBALL_API_ENABLED,
});

export const isDemoMode = appConfig.dataSource === 'seed';
