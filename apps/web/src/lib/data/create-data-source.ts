import { createSeedDataSource, createSupabaseDataSource, type HunchDataSource } from '@hunch/supabase';
import { getBrowserSupabase } from '@/lib/supabase/browser';
import { appConfig } from '@/lib/config';
import { createHttpFixtureFeed } from '@/lib/football/http-feed';
import { createBrowserStorage } from './browser-storage';

/** The one place that decides where data comes from. */
export const createDataSource = (): HunchDataSource =>
  appConfig.dataSource === 'seed'
    ? createSeedDataSource({
        storage: createBrowserStorage(),
        ...(appConfig.features.footballApi ? { fixtureFeed: createHttpFixtureFeed() } : {}),
      })
    : createSupabaseDataSource(getBrowserSupabase(appConfig.supabase));
