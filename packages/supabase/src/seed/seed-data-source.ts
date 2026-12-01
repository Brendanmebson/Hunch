import { STARTING_COINS } from '@hunch/scoring';
import type { Group } from '@hunch/types';
import type { HunchDataSource } from '../data-source';
import type { KeyValueStorage } from '../storage';
import { SEED_OUTCOMES, seedFixtures } from './fixtures';
import { SEED_GROUPS, SEED_JOINABLE_GROUPS } from './groups';

/** The player's own seed state. Stored as JSON under one key, like the prototype's "hunch-v2". */
export type SeedPlayerState = {
  readonly joinedGroupIds: readonly string[];
  readonly createdGroups: readonly Group[];
  /** Coin ledger deltas. The balance is STARTING_COINS plus their sum. */
  readonly coinLedger: readonly number[];
};

export const SEED_STATE_KEY = 'hunch-seed-v1';

const EMPTY_STATE: SeedPlayerState = { joinedGroupIds: [], createdGroups: [], coinLedger: [] };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;
const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');
const isNumberArray = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'number');

/** Reads stored state, falling back to empty for anything missing or malformed. */
const parseState = (raw: string | null): SeedPlayerState => {
  if (!raw) return EMPTY_STATE;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return EMPTY_STATE;
  }
  if (!isRecord(parsed)) return EMPTY_STATE;
  return {
    joinedGroupIds: isStringArray(parsed.joinedGroupIds) ? parsed.joinedGroupIds : [],
    // Created groups are validated when group creation lands in stage 5.
    createdGroups: [],
    coinLedger: isNumberArray(parsed.coinLedger) ? parsed.coinLedger : [],
  };
};

export type SeedDataSourceOptions = {
  readonly storage: KeyValueStorage;
  /** The clock the sample matchday is placed against. */
  readonly now?: () => Date;
};

export const createSeedDataSource = ({
  storage,
  now = () => new Date(),
}: SeedDataSourceOptions): HunchDataSource => {
  const readState = () => parseState(storage.read(SEED_STATE_KEY));

  return {
    listFixtures: async () => seedFixtures(now()),
    getFixture: async (fixtureId) => seedFixtures(now()).find((fixture) => fixture.id === fixtureId) ?? null,
    getOutcome: async (fixtureId) => SEED_OUTCOMES[fixtureId] ?? null,
    listGroups: async () => {
      const state = readState();
      const joined = SEED_JOINABLE_GROUPS.filter((group) => state.joinedGroupIds.includes(group.id));
      return [...SEED_GROUPS, ...joined, ...state.createdGroups];
    },
    getCoinBalance: async () => readState().coinLedger.reduce((sum, delta) => sum + delta, STARTING_COINS),
  };
};
