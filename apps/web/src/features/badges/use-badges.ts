import { badgesFor, type Badge } from '@hunch/scoring';
import {
  useEntitlementsQuery,
  useMyPicksQuery,
  useProgressQuery,
  useRewardsQuery,
  useSeasonPassQuery,
} from '@/lib/data/queries';

/** Every badge with its progress, or undefined until the data it counts from has loaded. */
export const useBadges = (): readonly Badge[] | undefined => {
  const { data: entitlements } = useEntitlementsQuery();
  const { data: rewards } = useRewardsQuery();
  const { data: myPicks } = useMyPicksQuery();
  const { data: progress } = useProgressQuery();
  const { data: pass } = useSeasonPassQuery();
  if (!entitlements || !rewards || !myPicks) return undefined;
  return badgesFor({
    matchesPicked: Object.values(myPicks).filter((picks) => Object.keys(picks).length).length,
    streakDays: rewards.streakDays,
    itemsOwned: entitlements.ownedItemIds.length,
    bestRun: progress?.streak.best ?? 0,
    passTier: pass?.tier ?? 0,
    isPro: entitlements.isPro,
  });
};
