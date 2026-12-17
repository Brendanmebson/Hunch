import { createSeedDataSource, createSupabaseDataSource, type HunchDataSource } from '@hunch/supabase';
import { getBrowserSupabase } from '@/lib/supabase/browser';
import { appConfig } from '@/lib/config';
import { withDemoMatches, seedDemoSlips } from '@/lib/football/demo-matches';
import { createHttpFixtureFeed } from '@/lib/football/http-feed';
import { createBrowserStorage } from './browser-storage';

/** The one place that decides where data comes from. */
export const createDataSource = (): HunchDataSource => {
  if (appConfig.dataSource !== 'seed') return createSupabaseDataSource(getBrowserSupabase(appConfig.supabase));
  const storage = createBrowserStorage();
  if (!appConfig.features.footballApi) return createSeedDataSource({ storage });
  seedDemoSlips(storage);
  return createSeedDataSource({ storage, fixtureFeed: withDemoMatches(createHttpFixtureFeed()) });
};
