import { useCupProgressQuery } from '@/lib/data/queries';
import type { Cup } from './competitions';

/**
 * A cup as the page should show it: the live rounds when the feed has any, else
 * the sample progress. `isSample` says which, so sample data is never passed off as live.
 */
export const useCupView = (cup: Cup) => {
  const { data: live, isPending } = useCupProgressQuery(cup.leagueId);
  const liveRounds = live?.rounds ?? [];
  const isLive = liveRounds.length > 0;
  return {
    cup: isLive ? { ...cup, rounds: liveRounds } : cup,
    isSample: !isLive,
    isLoading: cup.leagueId !== undefined && isPending,
  };
};
