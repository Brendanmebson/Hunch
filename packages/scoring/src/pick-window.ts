import type { Fixture } from '@hunch/types';

/** When picks on a fixture close: its matchweek deadline if it has one, else its kick-off. */
export const pickDeadline = (fixture: Pick<Fixture, 'kickoffAt' | 'lockAt'>): string =>
  fixture.lockAt ?? fixture.kickoffAt;

/**
 * Picks can be made or changed only before the deadline and before kick-off.
 * The database must enforce the same rule; this copy lets the app say so up front.
 */
export const isPickWindowOpen = (
  fixture: Pick<Fixture, 'kickoffAt' | 'lockAt' | 'status'>,
  now: Date,
): boolean => fixture.status.kind === 'scheduled' && now.getTime() < Date.parse(pickDeadline(fixture));
