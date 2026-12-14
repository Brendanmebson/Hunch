import { isPickWindowOpen } from '@hunch/scoring';
import type { Fixture, Group, PickSet } from '@hunch/types';

/**
 * Groups can keep their call hidden until you've picked. Once picks close
 * everyone can see it, picked or not. The database applies the same rule to call tallies.
 */
export const canSeeGroupCall = (
  group: Group,
  fixture: Fixture,
  myPicks: PickSet | undefined,
  now: Date,
): boolean =>
  !group.hideUntilPick || Object.keys(myPicks ?? {}).length > 0 || !isPickWindowOpen(fixture, now);
