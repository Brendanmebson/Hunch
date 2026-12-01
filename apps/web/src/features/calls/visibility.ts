import type { Fixture, Group, PickSet } from '@hunch/types';
import { hasStarted } from '@/features/fixtures/fixture-status';

/**
 * Groups can keep their call hidden until you've picked. Once a match starts
 * everyone can see it. The database applies the same rule to call tallies.
 */
export const canSeeGroupCall = (group: Group, fixture: Fixture, myPicks: PickSet | undefined): boolean =>
  !group.hideUntilPick || Object.keys(myPicks ?? {}).length > 0 || hasStarted(fixture);
