import type { Fixture } from '@hunch/types';

/**
 * Picks can be made or changed only before kick-off. The database enforces the
 * same rule on `fixtures.kickoff_at`; this copy lets the app say so up front.
 */
export const isPickWindowOpen = (fixture: Pick<Fixture, 'kickoffAt' | 'status'>, now: Date): boolean =>
  fixture.status.kind === 'scheduled' && now.getTime() < Date.parse(fixture.kickoffAt);
