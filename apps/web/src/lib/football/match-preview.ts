import 'server-only';
import { createMemoryStorage, createSeedDataSource } from '@hunch/supabase';
import type { Fixture } from '@hunch/types';
import { appConfig } from '@/lib/config';
import { feedFixture } from './server-feed';

/** The fixture behind a match link, read on the server so the shared preview can name the teams. */
export const fixtureForPreview = async (fixtureId: string): Promise<Fixture | null> => {
  if (appConfig.features.footballApi) {
    const live = await feedFixture(fixtureId);
    if (live) return live;
  }
  if (appConfig.dataSource !== 'seed') return null;
  try {
    return await createSeedDataSource({ storage: createMemoryStorage() }).getFixture(fixtureId);
  } catch {
    return null;
  }
};
