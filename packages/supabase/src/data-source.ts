import type { Fixture, Group, Outcome } from '@hunch/types';

/**
 * Everything the apps read and write goes through this contract. The seed
 * implementation serves the prototype's sample data; the Supabase one reads the
 * synced tables. Switching between them is the NEXT_PUBLIC_HUNCH_DATA_SOURCE
 * setting. Later stages add picks, chat, settlement and the shop.
 */
export type HunchDataSource = {
  readonly listFixtures: () => Promise<readonly Fixture[]>;
  readonly getFixture: (fixtureId: string) => Promise<Fixture | null>;
  /** Full-time record, once a fixture has finished. */
  readonly getOutcome: (fixtureId: string) => Promise<Outcome | null>;
  /** The groups the signed-in player belongs to, Global first. */
  readonly listGroups: () => Promise<readonly Group[]>;
  /** The coin balance: the sum of the player's coin ledger. Read only. */
  readonly getCoinBalance: () => Promise<number>;
};
