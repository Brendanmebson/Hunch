import type { Group } from '@hunch/types';
import { SEED_GROUPS, SEED_JOINABLE_GROUPS } from './groups';

export type SeedPlayer = { readonly username: string; readonly name: string };

/** Names nobody may take. */
const RESERVED = ['you', 'hunch', 'admin', 'support'];

export const usernameOf = (name: string): string => name.toLowerCase();

const everyName = [...SEED_GROUPS, ...SEED_JOINABLE_GROUPS].flatMap((group: Group) => group.memberNames);

/** Every sample player once, by username. */
export const SEED_DIRECTORY: ReadonlyMap<string, SeedPlayer> = new Map(
  everyName.map((name) => [usernameOf(name), { username: usernameOf(name), name }]),
);

/** Whether a sample player, or Hunch itself, already has this username. */
export const isSeedUsername = (input: string): boolean => {
  const username = input.trim().replace(/^@/, '').toLowerCase();
  return SEED_DIRECTORY.has(username) || RESERVED.includes(username);
};
