import { readConfig } from '@hunch/supabase';

/** The same config as the web app, read from Expo's public env vars (EXPO_PUBLIC_*). */
export const appConfig = readConfig({
  NEXT_PUBLIC_HUNCH_DATA_SOURCE: process.env.EXPO_PUBLIC_HUNCH_DATA_SOURCE,
  NEXT_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});
