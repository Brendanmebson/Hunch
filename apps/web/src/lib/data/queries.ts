'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { PassTrack } from '@hunch/scoring';
import type { DemoPurchase, OwnMessageBody, Slip } from '@hunch/supabase';
import { fetchLeagueTable } from '@/lib/football/http-feed';
import { startPurchase } from '@/lib/payments/start-purchase';
import type { ChatMessage, SeasonPicks } from '@hunch/types';
import { useEffect } from 'react';
import { useDataSource } from './data-source-context';

export const queryKeys = {
  groups: ['groups'] as const,
  coinBalance: ['coin-balance'] as const,
  fixtures: ['fixtures'] as const,
  fixture: (fixtureId: string) => ['fixture', fixtureId] as const,
  outcome: (fixtureId: string) => ['outcome', fixtureId] as const,
  myPicks: ['my-picks'] as const,
  groupPicks: (groupId: string, fixtureId: string) => ['group-picks', groupId, fixtureId] as const,
  allGroupPicks: ['group-picks'] as const,
  stats: (fixtureId: string) => ['stats', fixtureId] as const,
  deepStats: (fixtureId: string, groupId: string) => ['deep-stats', fixtureId, groupId] as const,
  entitlements: ['entitlements'] as const,
  session: ['session'] as const,
  seasonLeagues: ['season-leagues'] as const,
  seasonPicks: ['season-picks'] as const,
  groupByCode: (code: string) => ['group-by-code', code] as const,
  messages: (groupId: string) => ['messages', groupId] as const,
  rewards: ['rewards'] as const,
  seasonPass: ['season-pass'] as const,
  progress: ['progress'] as const,
  groupRuns: (groupId: string) => ['group-runs', groupId] as const,
  leagueTable: (leagueId: number) => ['league-table', leagueId] as const,
  profile: ['profile'] as const,
};

/** The week's division, called-it streak and called-it picks. Settles at full time, so a minute's staleness is fine. */
export const useProgressQuery = () => {
  const dataSource = useDataSource();
  return useQuery({ queryKey: queryKeys.progress, queryFn: dataSource.getProgress, staleTime: 60_000 });
};

/** Group members' runs of right picks, for the badges in chat. */
export const useGroupRunsQuery = (groupId: string) => {
  const dataSource = useDataSource();
  return useQuery({
    queryKey: queryKeys.groupRuns(groupId),
    queryFn: () => dataSource.getGroupRuns(groupId),
    staleTime: 60_000,
  });
};

/** A real league's table. The server refreshes it every few hours, so the browser keeps it for ten minutes. */
export const useLeagueTableQuery = (leagueId: number) =>
  useQuery({
    queryKey: queryKeys.leagueTable(leagueId),
    queryFn: () => fetchLeagueTable(leagueId),
    staleTime: 10 * 60_000,
  });

export const useGroupsQuery = () => {
  const dataSource = useDataSource();
  return useQuery({ queryKey: queryKeys.groups, queryFn: dataSource.listGroups });
};

export const useCoinBalanceQuery = () => {
  const dataSource = useDataSource();
  return useQuery({ queryKey: queryKeys.coinBalance, queryFn: dataSource.getCoinBalance });
};

export const useFixturesQuery = () => {
  const dataSource = useDataSource();
  return useQuery({ queryKey: queryKeys.fixtures, queryFn: dataSource.listFixtures });
};

export const useFixtureQuery = (fixtureId: string) => {
  const dataSource = useDataSource();
  return useQuery({
    queryKey: queryKeys.fixture(fixtureId),
    queryFn: () => dataSource.getFixture(fixtureId),
  });
};

export const useOutcomeQuery = (fixtureId: string, enabled: boolean) => {
  const dataSource = useDataSource();
  return useQuery({
    queryKey: queryKeys.outcome(fixtureId),
    queryFn: () => dataSource.getOutcome(fixtureId),
    enabled,
  });
};

export const useMyPicksQuery = () => {
  const dataSource = useDataSource();
  return useQuery({ queryKey: queryKeys.myPicks, queryFn: dataSource.getMyPicks });
};

export const useFixtureStatsQuery = (fixtureId: string, enabled: boolean) => {
  const dataSource = useDataSource();
  return useQuery({
    queryKey: queryKeys.stats(fixtureId),
    queryFn: () => dataSource.getFixtureStats(fixtureId),
    enabled,
  });
};

export const useDeepStatsQuery = (fixtureId: string, groupId: string, enabled: boolean) => {
  const dataSource = useDataSource();
  return useQuery({
    queryKey: queryKeys.deepStats(fixtureId, groupId),
    queryFn: () => dataSource.getDeepStats(fixtureId, groupId),
    enabled,
  });
};

export const useEntitlementsQuery = () => {
  const dataSource = useDataSource();
  return useQuery({ queryKey: queryKeys.entitlements, queryFn: dataSource.getEntitlements });
};

/** Saves a slip, then refreshes everything that reads saved picks. */
export const useSavePicksMutation = () => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (slip: Slip) => dataSource.savePicks(slip),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.myPicks });
      void queryClient.invalidateQueries({ queryKey: queryKeys.allGroupPicks });
      void queryClient.invalidateQueries({ queryKey: queryKeys.seasonPass });
    },
  });
};

export const useUnlockDeepStatsMutation = () => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (fixtureId: string) => dataSource.unlockDeepStats(fixtureId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.entitlements });
      void queryClient.invalidateQueries({ queryKey: queryKeys.coinBalance });
      void queryClient.invalidateQueries({ queryKey: ['deep-stats'] });
    },
  });
};

export const useSeasonLeaguesQuery = () => {
  const dataSource = useDataSource();
  return useQuery({
    queryKey: queryKeys.seasonLeagues,
    queryFn: dataSource.listSeasonLeagues,
    staleTime: Infinity,
  });
};

export const useSeasonPicksQuery = () => {
  const dataSource = useDataSource();
  return useQuery({ queryKey: queryKeys.seasonPicks, queryFn: dataSource.getSeasonPicks });
};

export const useSaveSeasonPicksMutation = () => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ league, picks }: { readonly league: string; readonly picks: SeasonPicks }) =>
      dataSource.saveSeasonPicks(league, picks),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.seasonPicks }),
  });
};

export const useCreateGroupMutation = () => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dataSource.createGroup,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.groups }),
  });
};

export const useJoinGroupMutation = () => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dataSource.joinGroup,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.groups }),
  });
};

export const useGroupByCodeQuery = (code: string) => {
  const dataSource = useDataSource();
  return useQuery({ queryKey: queryKeys.groupByCode(code), queryFn: () => dataSource.findGroupByCode(code) });
};

const appendMessage =
  (message: ChatMessage) =>
  (current: readonly ChatMessage[] | undefined): readonly ChatMessage[] | undefined =>
    current && !current.some((existing) => existing.id === message.id) ? [...current, message] : current;

/**
 * A group's chat, kept live. New messages from the subscription are appended to
 * the cached list; opening the chat refetches, so anything that arrived while
 * the player was elsewhere shows up.
 */
export const useMessagesQuery = (groupId: string | null) => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!groupId) return;
    const queryKey = queryKeys.messages(groupId);
    return dataSource.subscribeToMessages(groupId, (message) => {
      if (queryClient.getQueryData(queryKey) === undefined) {
        // The first load is still running; refetch so this message isn't lost.
        void queryClient.invalidateQueries({ queryKey });
        return;
      }
      queryClient.setQueryData(queryKey, appendMessage(message));
    });
  }, [dataSource, queryClient, groupId]);
  return useQuery({
    queryKey: queryKeys.messages(groupId ?? ''),
    queryFn: () => dataSource.listMessages(groupId ?? ''),
    enabled: groupId !== null,
    refetchOnMount: 'always',
  });
};

export const useSendMessageMutation = (groupId: string) => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: OwnMessageBody) => dataSource.sendMessage(groupId, body),
    onSuccess: (message) => queryClient.setQueryData(queryKeys.messages(groupId), appendMessage(message)),
  });
};

export const useSendGiftMutation = (groupId: string) => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ recipient, giftId }: { readonly recipient: string; readonly giftId: string }) =>
      dataSource.sendGift(groupId, recipient, giftId),
    onSuccess: (message) => {
      queryClient.setQueryData(queryKeys.messages(groupId), appendMessage(message));
      void queryClient.invalidateQueries({ queryKey: queryKeys.coinBalance });
    },
  });
};

export const useRewardsQuery = () => {
  const dataSource = useDataSource();
  return useQuery({ queryKey: queryKeys.rewards, queryFn: dataSource.getRewards });
};

/** Everything a coin change can affect: the balance, what's owned and which rewards are left. */
const useInvalidateWallet = () => {
  const queryClient = useQueryClient();
  return () => {
    for (const queryKey of [
      queryKeys.coinBalance,
      queryKeys.entitlements,
      queryKeys.rewards,
      queryKeys.seasonPass,
    ]) {
      void queryClient.invalidateQueries({ queryKey });
    }
  };
};

/** Season pass progress. Check-ins and picks move it, so it's refreshed with the wallet. */
export const useSeasonPassQuery = () => {
  const dataSource = useDataSource();
  return useQuery({ queryKey: queryKeys.seasonPass, queryFn: dataSource.getSeasonPass });
};

export const useClaimPassRewardMutation = () => {
  const dataSource = useDataSource();
  const invalidate = useInvalidateWallet();
  return useMutation({
    mutationFn: ({ track, tier }: { readonly track: PassTrack; readonly tier: number }) =>
      dataSource.claimPassReward(track, tier),
    onSuccess: invalidate,
  });
};

export const useClaimRewardMutation = () => {
  const dataSource = useDataSource();
  const invalidate = useInvalidateWallet();
  return useMutation({ mutationFn: dataSource.claimReward, onSuccess: invalidate });
};

export const useBuyItemMutation = () => {
  const dataSource = useDataSource();
  const invalidate = useInvalidateWallet();
  return useMutation({
    mutationFn: ({ itemId, groupId }: { readonly itemId: string; readonly groupId: string | null }) =>
      dataSource.buyItem(itemId, groupId),
    onSuccess: invalidate,
  });
};

export const useToggleLookMutation = () => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dataSource.toggleLook,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.entitlements }),
  });
};

/**
 * Pays for coins or a plan. With payments on, this sends the player to Paystack
 * and the webhook grants the purchase; resolves 'redirecting'. Otherwise the
 * demo grants it on the spot; resolves 'granted'.
 */
export const usePurchaseMutation = () => {
  const dataSource = useDataSource();
  const invalidate = useInvalidateWallet();
  return useMutation({
    mutationFn: (purchase: DemoPurchase): Promise<'granted' | 'redirecting'> =>
      startPurchase(dataSource, purchase),
    onSuccess: (result) => {
      if (result === 'granted') invalidate();
    },
  });
};

/** The player's character and club. */
export const useProfileQuery = () => {
  const dataSource = useDataSource();
  return useQuery({ queryKey: queryKeys.profile, queryFn: dataSource.getProfile });
};

export const useSaveOutfitMutation = () => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dataSource.saveOutfit,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.profile }),
  });
};

export const useSetProfilePhotoMutation = () => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dataSource.setProfilePhoto,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.profile }),
  });
};

export const useSetFavouriteClubMutation = () => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dataSource.setFavouriteClub,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.profile }),
  });
};

/** Buys paid pieces one after another, then refreshes the wallet. */
export const useBuyWearMutation = () => {
  const dataSource = useDataSource();
  const invalidate = useInvalidateWallet();
  return useMutation({
    mutationFn: async (pieceIds: readonly string[]) => {
      for (const pieceId of pieceIds) await dataSource.buyWear(pieceId);
    },
    onSettled: invalidate,
  });
};
