import {
  clubByName,
  GIFTS,
  parseOutfit,
  PASS_SEASON,
  passRewardAt,
  rewardRows,
  seasonPassView,
  type RewardRow,
} from '@hunch/scoring';
import type {
  ChatMessage,
  DeepStats,
  Entitlements,
  Fixture,
  Group,
  LookSlot,
  SeasonPicks,
} from '@hunch/types';
import { HUNCH_DB_SCHEMA, type HunchSupabaseClient } from '../config';
import {
  NotOwnedError,
  ShopRuleError,
  YOU,
  type CreateGroupResult,
  type HunchDataSource,
  type JoinGroupResult,
  type SavePicksResult,
  type SaveSeasonPicksResult,
} from '../data-source';
import { orThrow, toDomainError } from './errors';
import { toPlayerProgress, toPlayerRuns } from './progress';
import { FIXTURE_SELECT, isMessageBody, isOutcome, toFixture, type FixtureRow } from './rows';
import { votersFromTallies, type TallyRow } from './tallies';

const TIME_ZONE = 'Africa/Lagos';
/** Today's list runs from this long ago (finished matches) to this far ahead (the matchweek). */
const PAST_WINDOW_MS = 12 * 60 * 60 * 1000;
const AHEAD_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

const lagosToday = (): string => new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date());

type MessageRow = { id: string; group_id: string; author_id: string | null; body: unknown; sent_at: string };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isMessageRow = (value: unknown): value is MessageRow =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.group_id === 'string' &&
  (value.author_id === null || typeof value.author_id === 'string') &&
  typeof value.sent_at === 'string';

const isLookSlot = (value: unknown): value is LookSlot =>
  value === 'frame' || value === 'name' || value === 'crest' || value === 'theme';

const isPair = (value: unknown): value is readonly [number, number] =>
  Array.isArray(value) && value.length === 2 && value.every((entry) => typeof entry === 'number');

const isDeepStats = (value: unknown): value is DeepStats =>
  isRecord(value) &&
  isPair(value.cornersPerGame) &&
  isPair(value.cardsPerGame) &&
  isPair(value.averageFirstGoalMinute) &&
  isPair(value.over25InLast10) &&
  typeof value.groupCallsRight === 'number' &&
  typeof value.yourHitRate === 'number';

/**
 * The real data source: Supabase tables and RPCs, read and written as the
 * signed-in player, so row level security decides what they can see and do.
 * Group calls come from counts, never from other players' picks.
 */
export const createSupabaseDataSource = (supabase: HunchSupabaseClient): HunchDataSource => {
  /** The players this client has already joined to Hunch, so join_hunch runs once each. */
  const joined = new Set<string>();

  const myId = async (): Promise<string> => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw new Error('signed_out');
    if (!joined.has(data.user.id)) {
      orThrow(await supabase.rpc('join_hunch'));
      joined.add(data.user.id);
    }
    return data.user.id;
  };

  /** Display names for user ids, with the player shown as "You". */
  const namesFor = async (userIds: readonly string[]): Promise<Map<string, string>> => {
    const me = await myId();
    const others = [...new Set(userIds)].filter((id) => id !== me);
    const names = new Map<string, string>([[me, YOU]]);
    if (!others.length) return names;
    const rows = orThrow(await supabase.from('profiles').select('id, display_name').in('id', others));
    for (const row of rows ?? []) names.set(row.id, row.display_name);
    return names;
  };

  const toMessage = async (row: MessageRow): Promise<ChatMessage | null> => {
    if (!isMessageBody(row.body)) return null;
    const ids = [row.author_id ?? '', ...(row.body.kind === 'gift' ? [row.body.recipient] : [])].filter(
      Boolean,
    );
    const names = await namesFor(ids);
    const body =
      row.body.kind === 'gift'
        ? { ...row.body, recipient: names.get(row.body.recipient) ?? 'a friend' }
        : row.body;
    return {
      id: row.id,
      groupId: row.group_id,
      author: names.get(row.author_id ?? '') ?? 'A former member',
      sentAt: row.sent_at,
      body,
    };
  };

  const listGroups = async (): Promise<readonly Group[]> => {
    const me = await myId();
    const groups = orThrow(
      await supabase
        .from('groups')
        .select('id, name, kind, invite_code, hide_until_pick')
        .order('created_at'),
    );
    const members = orThrow(await supabase.from('group_members').select('group_id, user_id'));
    const names = await namesFor((members ?? []).map((member) => member.user_id));
    return (groups ?? [])
      .map((group): Group => ({
        id: group.id,
        name: group.name,
        kind: group.kind === 'global' ? 'global' : 'private',
        inviteCode: group.invite_code,
        hideUntilPick: group.hide_until_pick,
        memberNames: (members ?? [])
          .filter((member) => member.group_id === group.id && member.user_id !== me)
          .map((member) => names.get(member.user_id) ?? 'Player'),
      }))
      .sort((a, b) => (a.kind === 'global' ? -1 : b.kind === 'global' ? 1 : 0));
  };

  const getEntitlements = async (): Promise<Entitlements> => {
    const me = await myId();
    const [pro, plans, inventory, unlocks, owned, equipped, perks, paid] = await Promise.all([
      supabase.rpc('has_pro', { p_user_id: me }),
      supabase.from('subscriptions').select('plan, group_id, status').neq('status', 'cancelled'),
      supabase.from('inventory').select('item_id, quantity'),
      supabase.from('deep_stats_unlocks').select('fixture_id'),
      supabase.from('owned_items').select('item_id'),
      supabase.from('equipped_items').select('slot, item_id'),
      supabase.from('group_perks').select('group_id, item_id'),
      supabase.from('purchases').select('id', { count: 'exact', head: true }),
    ]);
    const quantity = (itemId: string) =>
      orThrow(inventory)?.find((row) => row.item_id === itemId)?.quantity ?? 0;
    const groupPerks: Record<string, string[]> = {};
    for (const row of orThrow(perks) ?? [])
      groupPerks[row.group_id] = [...(groupPerks[row.group_id] ?? []), row.item_id];
    const equippedSlots: Partial<Record<LookSlot, string>> = {};
    for (const row of orThrow(equipped) ?? []) {
      const slot: unknown = row.slot;
      if (isLookSlot(slot) && typeof row.item_id === 'string') equippedSlots[slot] = row.item_id;
    }
    const myPlans = orThrow(plans) ?? [];
    return {
      isPro: orThrow(pro) === true && myPlans.some((plan) => plan.plan === 'pro'),
      groupProGroupId: myPlans.find((plan) => plan.plan === 'group_pro')?.group_id ?? null,
      statsPacks: quantity('h-stats'),
      streakShields: quantity('h-shield'),
      doubleCheckIns: quantity('h-double'),
      deepStatsFixtureIds: (orThrow(unlocks) ?? []).map((row) => row.fixture_id),
      ownedItemIds: (orThrow(owned) ?? []).map((row) => row.item_id),
      equipped: equippedSlots,
      groupPerks,
      starterPackAvailable: paid.error === null && paid.count === 0,
    };
  };

  const getFixture = async (fixtureId: string): Promise<Fixture | null> => {
    const row = orThrow(
      await supabase.from('fixtures').select(FIXTURE_SELECT).eq('id', fixtureId).maybeSingle<FixtureRow>(),
    );
    return row ? toFixture(row) : null;
  };

  return {
    now: () => new Date(),

    listFixtures: async () => {
      const now = Date.now();
      const rows = orThrow(
        await supabase
          .from('fixtures')
          .select(FIXTURE_SELECT)
          .gte('kickoff_at', new Date(now - PAST_WINDOW_MS).toISOString())
          .lte('kickoff_at', new Date(now + AHEAD_WINDOW_MS).toISOString())
          .order('kickoff_at')
          .returns<FixtureRow[]>(),
      );
      return (rows ?? []).flatMap((row) => toFixture(row) ?? []);
    },
    getFixture,
    getOutcome: async (fixtureId) => {
      const row = orThrow(
        await supabase.from('match_stats').select('outcome').eq('fixture_id', fixtureId).maybeSingle(),
      );
      return row && isOutcome(row.outcome) ? row.outcome : null;
    },

    listGroups,
    getCoinBalance: async () => {
      const row = orThrow(await supabase.from('coin_balances').select('balance').maybeSingle());
      return row?.balance ?? 0;
    },

    listGroupPicks: async (groupId, fixtureId) => {
      const [tallies, pickers] = await Promise.all([
        supabase
          .from('call_tallies')
          .select('market_key, option_key, backers')
          .eq('group_id', groupId)
          .eq('fixture_id', fixtureId),
        supabase
          .from('fixture_pickers')
          .select('players')
          .eq('group_id', groupId)
          .eq('fixture_id', fixtureId)
          .maybeSingle(),
      ]);
      const rows: readonly TallyRow[] = orThrow(tallies) ?? [];
      return votersFromTallies(rows, orThrow(pickers)?.players ?? 0);
    },
    getMyPicks: async () => {
      const rows = orThrow(await supabase.from('picks').select('fixture_id, market_key, option_key'));
      const picks: Record<string, Record<string, string>> = {};
      for (const row of rows ?? [])
        picks[row.fixture_id] = { ...(picks[row.fixture_id] ?? {}), [row.market_key]: row.option_key };
      return picks;
    },
    savePicks: async (slip) => {
      const { data, error } = await supabase.functions.invoke<{ results: SavePicksResult[] }>('save-picks', {
        body: { slip },
      });
      if (error || !data) throw new Error('save_failed');
      return data.results;
    },

    getFixtureStats: async () => null,
    getDeepStats: async (fixtureId) => {
      const row = orThrow(
        await supabase.from('deep_stats').select('stats').eq('fixture_id', fixtureId).maybeSingle(),
      );
      const stats: unknown = row?.stats;
      return isDeepStats(stats) ? stats : null;
    },
    getEntitlements,
    unlockDeepStats: async (fixtureId) => {
      orThrow(await supabase.rpc('unlock_deep_stats', { p_fixture_id: fixtureId }));
    },

    listSeasonLeagues: async () => {
      const rows = orThrow(
        await supabase
          .from('season_leagues')
          .select('league, clubs, relegation_places, closes_at')
          .order('league'),
      );
      return (rows ?? []).map((row) => ({
        league: row.league,
        clubs: row.clubs,
        relegationPlaces: row.relegation_places,
        closesAt: row.closes_at,
      }));
    },
    getSeasonPicks: async () => {
      const rows = orThrow(
        await supabase.from('season_picks').select('league, winner, golden_boot_club, top_four, relegated'),
      );
      const picks: Record<string, SeasonPicks> = {};
      for (const row of rows ?? []) {
        picks[row.league] = {
          winner: row.winner,
          goldenBootClub: row.golden_boot_club,
          topFour: row.top_four,
          relegated: row.relegated,
        };
      }
      return picks;
    },
    saveSeasonPicks: async (league, picks): Promise<SaveSeasonPicksResult> => {
      const { error } = await supabase.rpc('save_season_picks', {
        p_league: league,
        p_winner: picks.winner,
        p_golden_boot_club: picks.goldenBootClub,
        p_top_four: picks.topFour,
        p_relegated: picks.relegated,
      });
      if (!error) return { status: 'saved' };
      if (error.message === 'season_closed') return { status: 'closed' };
      return {
        status: 'invalid',
        problem: error.message === 'unknown_club' ? 'unknown_club' : 'club_in_top_four_and_relegated',
      };
    },

    createGroup: async ({ name, hideUntilPick }): Promise<CreateGroupResult> => {
      const { data, error } = await supabase.rpc('create_group', {
        p_name: name,
        p_hide_until_pick: hideUntilPick,
      });
      if (error?.message === 'group_limit_reached') return { status: 'limit_reached', limit: 3 };
      if (error?.message === 'invalid_name') return { status: 'invalid_name' };
      if (error) throw toDomainError(error);
      const group = (await listGroups()).find((candidate) => candidate.id === data.id);
      if (!group) throw new Error('group_not_found');
      return { status: 'created', group };
    },
    joinGroup: async (inviteCode): Promise<JoinGroupResult> => {
      const result = orThrow(await supabase.rpc('join_group', { p_code: inviteCode }));
      if (result.status !== 'joined' && result.status !== 'already_member') return { status: 'not_found' };
      const group = (await listGroups()).find((candidate) => candidate.id === result.group_id);
      if (!group) return { status: 'not_found' };
      return { status: result.status, group };
    },
    findGroupByCode: async (inviteCode) => {
      const rows = orThrow(await supabase.rpc('group_invite', { p_code: inviteCode }));
      const row = rows?.[0];
      return row
        ? {
            id: row.id,
            name: row.name,
            inviteCode: row.invite_code,
            memberCount: row.member_count,
            hideUntilPick: row.hide_until_pick,
          }
        : null;
    },

    listMessages: async (groupId) => {
      const rows = orThrow(
        await supabase
          .from('messages')
          .select('id, group_id, author_id, body, sent_at')
          .eq('group_id', groupId)
          .order('sent_at')
          .limit(200),
      );
      const messages = await Promise.all((rows ?? []).filter(isMessageRow).map((row) => toMessage(row)));
      return messages.flatMap((message) => message ?? []);
    },
    sendMessage: async (groupId, body) => {
      const me = await myId();
      const row = orThrow(
        await supabase
          .from('messages')
          .insert({ group_id: groupId, author_id: me, body })
          .select()
          .single<MessageRow>(),
      );
      const message = row ? await toMessage(row) : null;
      if (!message) throw new Error('message_not_saved');
      return message;
    },
    sendGift: async (groupId, recipient, giftId) => {
      const gift = GIFTS.find((candidate) => candidate.id === giftId);
      if (!gift) throw new NotOwnedError('Unknown gift');
      const members = orThrow(await supabase.from('group_members').select('user_id').eq('group_id', groupId));
      const names = await namesFor((members ?? []).map((member) => member.user_id));
      const recipientId = [...names.entries()].find(([, name]) => name === recipient)?.[0];
      if (!recipientId) throw new ShopRuleError('Gifts go to members of this group');
      const row = orThrow(
        await supabase.rpc('send_gift', {
          p_group_id: groupId,
          p_recipient: recipientId,
          p_gift_id: `gift-${gift.id}`,
        }),
      );
      const message = await toMessage(row);
      if (!message) throw new Error('gift_not_saved');
      return message;
    },
    subscribeToMessages: (groupId, onMessage) => {
      const channel = supabase
        .channel(`messages:${groupId}`)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: HUNCH_DB_SCHEMA, table: 'messages', filter: `group_id=eq.${groupId}` },
          (change) => {
            const row: unknown = change.new;
            if (!isMessageRow(row)) return;
            void toMessage(row).then((message) => {
              if (message) onMessage(message);
            });
          },
        )
        .subscribe();
      return () => {
        void supabase.removeChannel(channel);
      };
    },

    getGroupRuns: async (groupId) => {
      await myId();
      return toPlayerRuns(orThrow(await supabase.rpc('group_runs', { p_group_id: groupId })));
    },
    getProgress: async () => {
      await myId();
      return toPlayerProgress(orThrow(await supabase.rpc('my_progress')), getFixture);
    },
    getRewards: async () => {
      const me = await myId();
      const [profile, claims, settled, double] = await Promise.all([
        supabase.from('profiles').select('streak_days, last_check_in').eq('id', me).single(),
        supabase
          .from('coin_ledger')
          .select('reason, reference')
          .in('reason', ['right_picks_reward', 'streak_bonus']),
        supabase.from('settlements').select('fixture_id, verdict').eq('user_id', me),
        supabase.from('inventory').select('quantity').eq('user_id', me).eq('item_id', 'h-double').maybeSingle(),
      ]);
      const profileRow = orThrow(profile);
      if (!profileRow) throw new Error('profile_missing');
      const streakDays: number = profileRow.streak_days;
      const doubleCheckIns = orThrow(double)?.quantity ?? 0;
      const claimedIds = (orThrow(claims) ?? []).map((row) =>
        row.reason === 'streak_bonus' ? 'streak-bonus' : `right-${row.reference}`,
      );
      const rightByFixture = new Map<string, number>();
      for (const row of orThrow(settled) ?? []) {
        rightByFixture.set(
          row.fixture_id,
          (rightByFixture.get(row.fixture_id) ?? 0) + (row.verdict === 'right' ? 1 : 0),
        );
      }
      const fixtureRows = rightByFixture.size
        ? (orThrow(
            await supabase
              .from('fixtures')
              .select(FIXTURE_SELECT)
              .in('id', [...rightByFixture.keys()])
              .returns<FixtureRow[]>(),
          ) ?? [])
        : [];
      const settledMatches = fixtureRows.flatMap((row) =>
        row.home && row.away
          ? [
              {
                fixtureId: row.id,
                title: `${row.home.name} v ${row.away.name}`,
                rightPicks: rightByFixture.get(row.id) ?? 0,
              },
            ]
          : [],
      );
      const checkedInToday = profileRow.last_check_in === lagosToday();
      const rows = rewardRows({
        checkedInToday,
        streakDays,
        claimedIds,
        settledMatches,
        doubleCheckIn: doubleCheckIns > 0,
      }).map((row): RewardRow =>
        row.id === 'invite'
          ? {
              ...row,
              detail: 'Paid automatically when a friend joins one of your groups with its code',
              status: 'locked',
              note: 'Automatic',
            }
          : row,
      );
      return { rows, streakDays, checkedInToday };
    },
    getSeasonPass: async () => {
      const me = await myId();
      const [xp, claims, pro] = await Promise.all([
        supabase.rpc('my_pass_xp'),
        supabase.from('pass_claims').select('track, tier').eq('season', PASS_SEASON),
        supabase.rpc('has_pro', { p_user_id: me }),
      ]);
      return seasonPassView({
        xp: Number(orThrow(xp) ?? 0),
        claimedIds: (orThrow(claims) ?? []).map((row) => `${row.track}-${row.tier}`),
        hasPro: orThrow(pro) === true,
      });
    },
    claimPassReward: async (track, tier) => {
      const reward = passRewardAt(track, tier);
      if (!reward) throw new ShopRuleError('That pass reward doesn’t exist');
      orThrow(await supabase.rpc('claim_pass_reward', { p_track: track, p_tier: tier }));
      return reward;
    },
    claimReward: async (rewardId) => orThrow(await supabase.rpc('claim_reward', { p_reward_id: rewardId })),
    buyItem: async (itemId, groupId) => {
      orThrow(await supabase.rpc('buy_item', { p_item_id: itemId, p_group_id: groupId }));
    },
    toggleLook: async (itemId) => {
      orThrow(await supabase.rpc('toggle_look', { p_item_id: itemId }));
    },
    applyDemoPurchase: async () => {
      throw new ShopRuleError('Purchases go through Paystack when connected to Supabase');
    },
    getProfile: async () => {
      const me = await myId();
      const row = orThrow(
        await supabase.from('profiles').select('favourite_club, avatar, photo').eq('id', me).single(),
      );
      return {
        favouriteClub: clubByName(row?.favourite_club ?? null)?.name ?? null,
        outfit: parseOutfit(row?.avatar),
        photo: row?.photo ?? null,
      };
    },
    saveOutfit: async (outfit) => {
      await myId();
      orThrow(await supabase.rpc('save_outfit', { p_outfit: outfit }));
    },
    setProfilePhoto: async (photo) => {
      await myId();
      orThrow(await supabase.rpc('set_profile_photo', { p_photo: photo }));
    },
    setFavouriteClub: async (club) => {
      await myId();
      orThrow(await supabase.rpc('set_favourite_club', { p_club: club }));
    },
    buyWear: async (pieceId) => {
      await myId();
      orThrow(await supabase.rpc('buy_item', { p_item_id: pieceId, p_group_id: null }));
    },
  };
};
