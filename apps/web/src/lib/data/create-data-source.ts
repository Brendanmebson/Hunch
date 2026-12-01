import { createSeedDataSource, type HunchDataSource } from '@hunch/supabase';
import { appConfig } from '@/lib/config';
import { createBrowserStorage } from './browser-storage';

/** Raised by screens that need the Supabase data source before its tables exist (stage 7). */
export class DataSourceUnavailableError extends Error {
  override readonly name = 'DataSourceUnavailableError';
}

const unavailable = (): never => {
  throw new DataSourceUnavailableError(
    'The Supabase data source needs the database from stage 7. Set NEXT_PUBLIC_HUNCH_DATA_SOURCE=seed until then.',
  );
};

/** The one place that decides where data comes from. */
export const createDataSource = (): HunchDataSource =>
  appConfig.dataSource === 'seed'
    ? createSeedDataSource({ storage: createBrowserStorage() })
    : {
        listFixtures: unavailable,
        getFixture: unavailable,
        getOutcome: unavailable,
        listGroups: unavailable,
        getCoinBalance: unavailable,
      };
