'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { GroupCrest, PassTrack, ScoringRules, GameId } from '@hunch/scoring';
import type { DemoPurchase, GrowthEvent, OwnMessageBody, Slip, GameRange } from '@hunch/supabase';
import { fetchCupProgress, fetchLeagueTable } from '@/lib/football/http-feed';
import { startPurchase } from '@/lib/payments/start-purchase';
import type { ChatMessage, SeasonPicks } from '@hunch/types';
import { useEffect } from 'react';
import { useDataSource } from './data-source-context';
import { useHydratedQuery } from './use-hydrated-query';

export const queryKeys = {
  groups: ['groups'] as const,
  coinBalance: ['coin-balance'] as const,
  fixtures: ['fixtures'] as const,
  allFixtures: ['fixtures', 'all'] as const,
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
  seasonCalls: (groupId: string) => ['season-calls', groupId] as const,
  ballonDorPick: ['ballon-dor-pick'] as const,
  ballonDorCall: (groupId: string) => ['ballon-dor-call', groupId] as const,
  groupByCode: (code: string) => ['group-by-code', code] as const,
  messages: (groupId: string) => ['messages', groupId] as const,
  rewards: ['rewards'] as const,
  repairableStreak: ['repairable-streak'] as const,
  missions: ['missions'] as const,
  gameBoards: ['game-board'] as const,
  gameBoard: (groupId: string, game: GameId, range: GameRange) =>
    ['game-board', groupId, game, range] as const,
  seasonPass: ['season-pass'] as const,
  progress: ['progress'] as const,
  headToHead: (groupId: string) => ['head-to-head', groupId] as const,
  groupRuns: (groupId: string) => ['group-runs', groupId] as const,
  leagueTable: (leagueId: number) => ['league-table', leagueId] as const,
  cupProgress: (leagueId: number) => ['cup-progress', leagueId] as const,
  profile: ['profile'] as const,
  memberPictures: ['member-pictures'] as const,
  memberOutfits: ['member-outfits'] as const,
  reminders: ['reminders'] as const,
  people: ['people'] as const,
  player: (username: string) => ['people', 'player', username] as const,
  myFans: ['people', 'fans'] as const,
  playerSearch: (query: string) => ['people', 'search', query] as const,
  threads: ['people', 'threads'] as const,
  thread: (username: string) => ['people', 'thread', username] as const,
};

/** The week's division, called-it streak and called-it picks. Settles at full time, so a minute's staleness is fine. */
export const useProgressQuery = () => {
  const dataSource = useDataSource();
  return useHydratedQuery({
    queryKey: queryKeys.progress,
    queryFn: dataSource.getProgress,
    staleTime: 60_000,
  });
};

export const useHeadToHeadQuery = (groupId: string) => {
  const dataSource = useDataSource();
  return useHydratedQuery({
    queryKey: queryKeys.headToHead(groupId),
    queryFn: () => dataSource.getHeadToHead(groupId),
    staleTime: 60_000,
  });
};

/** Group members' runs of right picks, for the badges in chat. */
export const useGroupRunsQuery = (groupId: string) => {
  const dataSource = useDataSource();
  return useHydratedQuery({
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

/** A cup's rounds from the live feed. Off until a league id is given; null when the feed has nothing. */
export const useCupProgressQuery = (leagueId: number | undefined) =>
  useQuery({
    queryKey: queryKeys.cupProgress(leagueId ?? 0),
    queryFn: () => fetchCupProgress(leagueId ?? 0),
    enabled: leagueId !== undefined,
    staleTime: 10 * 60_000,
    retry: false,
  });

export const useGroupsQuery = () => {
  const dataSource = useDataSource();
  return useHydratedQuery({ queryKey: queryKeys.groups, queryFn: dataSource.listGroups });
};

export const useMemberPicturesQuery = () => {
  const dataSource = useDataSource();
  return useHydratedQuery({
    queryKey: queryKeys.memberPictures,
    queryFn: dataSource.getMemberPictures,
    staleTime: 5 * 60_000,
  });
};

export const useMemberOutfitsQuery = () => {
  const dataSource = useDataSource();
  return useHydratedQuery({
    queryKey: queryKeys.memberOutfits,
    queryFn: dataSource.getMemberOutfits,
    staleTime: 5 * 60_000,
  });
};

export const useCoinBalanceQuery = () => {
  const dataSource = useDataSource();
  return useHydratedQuery({ queryKey: queryKeys.coinBalance, queryFn: dataSource.getCoinBalance });
};

export const useFixturesQuery = () => {
  const dataSource = useDataSource();
  return useHydratedQuery({ queryKey: queryKeys.fixtures, queryFn: dataSource.listFixtures });
};

/** Every match of the week in every competition, for browsing on the Live page. */
export const useAllFixturesQuery = () => {
  const dataSource = useDataSource();
  return useHydratedQuery({ queryKey: queryKeys.allFixtures, queryFn: dataSource.listAllFixtures });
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
  return useHydratedQuery({
    queryKey: queryKeys.outcome(fixtureId),
    queryFn: () => dataSource.getOutcome(fixtureId),
    enabled,
  });
};

const GOALS_REFRESH_MS = 60_000;

/** Who scored and when. Read again every minute while the match is live. */
export const useMatchGoalsQuery = (fixtureId: string, kind: 'scheduled' | 'live' | 'finished') => {
  const dataSource = useDataSource();
  return useQuery({
    queryKey: ['match-goals', fixtureId] as const,
    queryFn: () => dataSource.getMatchGoals(fixtureId),
    enabled: kind !== 'scheduled',
    staleTime: kind === 'live' ? 0 : Infinity,
    refetchInterval: kind === 'live' ? GOALS_REFRESH_MS : false,
  });
};

/** Goals, cards and substitutions in order. Read again every minute while live; off until asked for. */
export const useMatchEventsQuery = (
  fixtureId: string,
  kind: 'scheduled' | 'live' | 'finished',
  enabled = true,
) => {
  const dataSource = useDataSource();
  return useQuery({
    queryKey: ['match-events', fixtureId] as const,
    queryFn: () => dataSource.getMatchEvents(fixtureId),
    enabled: enabled && kind !== 'scheduled',
    staleTime: kind === 'live' ? 0 : Infinity,
    refetchInterval: kind === 'live' ? GOALS_REFRESH_MS : false,
  });
};

export const useMyPicksQuery = () => {
  const dataSource = useDataSource();
  return useHydratedQuery({ queryKey: queryKeys.myPicks, queryFn: dataSource.getMyPicks });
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
  return useHydratedQuery({ queryKey: queryKeys.entitlements, queryFn: dataSource.getEntitlements });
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
      // A call checks the player in for the day.
      void queryClient.invalidateQueries({ queryKey: queryKeys.rewards });
      // The first pick pays a bonus.
      void queryClient.invalidateQueries({ queryKey: queryKeys.coinBalance });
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
  return useHydratedQuery({
    queryKey: queryKeys.seasonLeagues,
    queryFn: dataSource.listSeasonLeagues,
    staleTime: Infinity,
  });
};

export const useSeasonPicksQuery = () => {
  const dataSource = useDataSource();
  return useHydratedQuery({ queryKey: queryKeys.seasonPicks, queryFn: dataSource.getSeasonPicks });
};

/** What a group predicted for the season. Empty until predictions close. */
export const useGroupSeasonCallsQuery = (groupId: string) => {
  const dataSource = useDataSource();
  return useHydratedQuery({
    queryKey: queryKeys.seasonCalls(groupId),
    queryFn: () => dataSource.getGroupSeasonCalls(groupId),
  });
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

export const useBallonDorPickQuery = () => {
  const dataSource = useDataSource();
  return useHydratedQuery({ queryKey: queryKeys.ballonDorPick, queryFn: dataSource.getBallonDorPick });
};

/** Who a group backed for the Ballon d'Or. Null until predictions close. */
export const useGroupBallonDorCallQuery = (groupId: string) => {
  const dataSource = useDataSource();
  return useHydratedQuery({
    queryKey: queryKeys.ballonDorCall(groupId),
    queryFn: () => dataSource.getGroupBallonDorCall(groupId),
  });
};

export const useSaveBallonDorPickMutation = () => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (player: string | null) => dataSource.saveBallonDorPick(player),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.ballonDorPick }),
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
  (current: readonly ChatMessage[] | undefined): readonly ChatMessage[] | undefined => {
    if (!current) return current;
    // A message seen before has been edited, deleted or reacted to.
    return current.some((existing) => existing.id === message.id)
      ? current.map((existing) => (existing.id === message.id ? message : existing))
      : [...current, message];
  };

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
  return useHydratedQuery({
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
    mutationFn: ({
      body,
      replyTo,
    }: {
      readonly body: OwnMessageBody;
      readonly replyTo?: string | undefined;
    }) => dataSource.sendMessage(groupId, body, replyTo),
    onSuccess: (message) => queryClient.setQueryData(queryKeys.messages(groupId), appendMessage(message)),
  });
};

/** Editing, deleting and reacting all hand back the message as it now stands. */
export const useChangeMessageMutation = (groupId: string) => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (
      change:
        | { readonly kind: 'edit'; readonly id: string; readonly text: string }
        | { readonly kind: 'delete'; readonly id: string }
        | { readonly kind: 'react'; readonly id: string; readonly emoji: string | null },
    ) => {
      switch (change.kind) {
        case 'edit':
          return dataSource.editMessage(groupId, change.id, change.text);
        case 'delete':
          return dataSource.deleteMessage(groupId, change.id);
        case 'react':
          return dataSource.reactToMessage(groupId, change.id, change.emoji);
      }
    },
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
  return useHydratedQuery({ queryKey: queryKeys.rewards, queryFn: dataSource.getRewards });
};

/** Everything a coin change can affect: the balance, what's owned and which rewards are left. */
const useInvalidateWallet = () => {
  const queryClient = useQueryClient();
  return () => {
    for (const queryKey of [
      queryKeys.coinBalance,
      queryKeys.entitlements,
      queryKeys.rewards,
      queryKeys.repairableStreak,
      queryKeys.missions,
      queryKeys.seasonPass,
      // Buying a group perk unlocks these.
      ['group-scoring'],
      ['group-crest'],
      ['season-table'],
    ]) {
      void queryClient.invalidateQueries({ queryKey });
    }
  };
};

/** Season pass progress. Check-ins and picks move it, so it's refreshed with the wallet. */
export const useSeasonPassQuery = () => {
  const dataSource = useDataSource();
  return useHydratedQuery({ queryKey: queryKeys.seasonPass, queryFn: dataSource.getSeasonPass });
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

/** Picks, chat and games all move missions, so they're re-read whenever they're shown. */
export const useMissionsQuery = () => {
  const dataSource = useDataSource();
  return useHydratedQuery({ queryKey: queryKeys.missions, queryFn: dataSource.getMissions, staleTime: 0 });
};

export const useGameBoardQuery = (groupId: string | undefined, game: GameId, range: GameRange) => {
  const dataSource = useDataSource();
  return useHydratedQuery({
    queryKey: queryKeys.gameBoard(groupId ?? '', game, range),
    queryFn: () => dataSource.getGameBoard(groupId ?? '', game, range),
    enabled: groupId !== undefined,
    staleTime: 0,
  });
};

export const useBuyGameHintMutation = () => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (game: GameId) => dataSource.buyGameHint(game),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.coinBalance }),
  });
};

export const useRecordGamePlayMutation = () => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ game, score }: { readonly game: GameId; readonly score: number }) =>
      dataSource.recordGamePlay(game, score),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.missions });
      void queryClient.invalidateQueries({ queryKey: queryKeys.gameBoards });
      void queryClient.invalidateQueries({ queryKey: queryKeys.coinBalance });
      // A finished game checks the player in for the day.
      void queryClient.invalidateQueries({ queryKey: queryKeys.rewards });
      void queryClient.invalidateQueries({ queryKey: queryKeys.seasonPass });
    },
  });
};

export const useClaimRewardMutation = () => {
  const dataSource = useDataSource();
  const invalidate = useInvalidateWallet();
  return useMutation({ mutationFn: dataSource.claimReward, onSuccess: invalidate });
};

/** The streak that broke in the last day or two and can be won back for coins, or null. */
export const useRepairableStreakQuery = () => {
  const dataSource = useDataSource();
  return useHydratedQuery({
    queryKey: queryKeys.repairableStreak,
    queryFn: dataSource.getRepairableStreak,
    staleTime: 0,
  });
};

export const useRepairStreakMutation = () => {
  const dataSource = useDataSource();
  const invalidate = useInvalidateWallet();
  return useMutation({ mutationFn: dataSource.repairStreak, onSuccess: invalidate });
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
  return useHydratedQuery({ queryKey: queryKeys.profile, queryFn: dataSource.getProfile });
};

export const useWeekRecapQuery = (groupId: string) => {
  const dataSource = useDataSource();
  return useHydratedQuery({
    queryKey: ['week-recap', groupId],
    queryFn: () => dataSource.getWeekRecap(groupId),
  });
};

export const useMyCallsQuery = () => {
  const dataSource = useDataSource();
  return useHydratedQuery({ queryKey: ['my-calls'], queryFn: dataSource.getMyCalls });
};

export const useWhatsAppQuery = () => {
  const dataSource = useDataSource();
  return useHydratedQuery({ queryKey: ['whatsapp'], queryFn: dataSource.getWhatsApp });
};

export const useStartWhatsAppMutation = () => {
  const dataSource = useDataSource();
  return useMutation({ mutationFn: dataSource.startWhatsAppVerification });
};

export const useConfirmWhatsAppMutation = () => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dataSource.confirmWhatsApp,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['whatsapp'] }),
  });
};

export const useRemoveWhatsAppMutation = () => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dataSource.removeWhatsApp,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['whatsapp'] }),
  });
};

export const useGroupScoringQuery = (groupId: string) => {
  const dataSource = useDataSource();
  return useHydratedQuery({
    queryKey: ['group-scoring', groupId],
    queryFn: () => dataSource.getGroupScoring(groupId),
    enabled: Boolean(groupId),
  });
};

export const useSetGroupScoringMutation = (groupId: string) => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (rules: ScoringRules) => dataSource.setGroupScoring(groupId, rules),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['group-scoring', groupId] });
      void queryClient.invalidateQueries({ queryKey: ['week-recap', groupId] });
    },
  });
};

export const useGroupCrestQuery = (groupId: string) => {
  const dataSource = useDataSource();
  return useHydratedQuery({
    queryKey: ['group-crest', groupId],
    queryFn: () => dataSource.getGroupCrest(groupId),
    enabled: Boolean(groupId),
  });
};

export const useSetGroupCrestMutation = (groupId: string) => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (crest: GroupCrest | null) => dataSource.setGroupCrest(groupId, crest),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['group-crest', groupId] }),
  });
};

export const useGroupSeasonPointsQuery = (groupId: string) => {
  const dataSource = useDataSource();
  return useHydratedQuery({
    queryKey: ['season-points', groupId],
    queryFn: () => dataSource.getGroupSeasonPoints(groupId),
    enabled: Boolean(groupId),
  });
};

export const useSeasonTableQuery = (groupId: string) => {
  const dataSource = useDataSource();
  return useHydratedQuery({
    queryKey: ['season-table', groupId],
    queryFn: () => dataSource.getSeasonTable(groupId),
  });
};

export const useRemindersQuery = () => {
  const dataSource = useDataSource();
  return useHydratedQuery({ queryKey: queryKeys.reminders, queryFn: dataSource.getReminders });
};

export const useSetRemindersMutation = () => {
  const dataSource = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dataSource.setReminders,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.reminders }),
  });
};

/** Fire and forget: measuring never gets in the way of what the player is doing. */
export const useTrackEvent = () => {
  const dataSource = useDataSource();
  return (name: GrowthEvent) => void dataSource.trackEvent(name).catch(() => undefined);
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
