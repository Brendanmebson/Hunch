import { settlePicks } from '@hunch/markets';
import {
  coinPackById,
  bonusFor,
  COIN_REWARDS,
  countsForStreak,
  GAME_IDS,
  GAME_REWARD_COINS,
  GAME_RULES,
  MISSION_PREFIX,
  missionRows,
  weekStartOf,
  type GameId,
  type MissionRow,
  nextStreak,
  passClaimId,
  passItemRefund,
  passRewardAt,
  passXp,
  seasonPassView,
  type BrokenStreak,
  type PassReward,
  type PassTrack,
  type SeasonPassView,
  STARTING_COINS,
  STREAK_REPAIR_PRICE,
  repairableStreak,
  rewardRows,
  shopItemById,
  shopItemsIn,
} from '@hunch/scoring';
import type { Entitlements, Fixture, Group, Outcome } from '@hunch/types';
import { InsufficientCoinsError, ShopRuleError, YOU, type DemoPurchase, type Rewards } from '../data-source';
import type { SeedPlayerState } from './state';

type ShopDeps = {
  readonly readState: () => SeedPlayerState;
  readonly writeState: (change: (state: SeedPlayerState) => SeedPlayerState) => void;
  /** Today's date in Lagos, YYYY-MM-DD. */
  readonly today: () => string;
  readonly fixtures: () => readonly Fixture[];
  readonly outcomeOf: (fixtureId: string) => Outcome | null;
  readonly memberGroups: () => readonly Group[];
  /** The Lagos date of a moment, YYYY-MM-DD. */
  readonly dateOf: (moment: string) => string;
  /** A number from 0 up to (not including) 1 that decides the surprise bonus. The server rolls it for real. */
  readonly roll: () => number;
};

const DAY_MS = 24 * 60 * 60 * 1000;

const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);

/** Adds coins to (or takes them from) the ledger inside a state change. Never lets the balance go below zero. */
const withLedger = (state: SeedPlayerState, delta: number): SeedPlayerState => {
  const balance = state.coinLedger.reduce((sum, entry) => sum + entry, STARTING_COINS);
  if (balance + delta < 0) throw new InsufficientCoinsError(`Needs ${-delta} coins`);
  return { ...state, coinLedger: [...state.coinLedger, delta] };
};

/**
 * Pro's 600 coins, paid at most once per calendar month however the plan is
 * started, stopped or combined with Group Pro.
 */
const withMonthlyGrant = (state: SeedPlayerState, month: string): SeedPlayerState =>
  state.proGrantMonth === month
    ? state
    : { ...withLedger(state, COIN_REWARDS.proMonthlyGrant), proGrantMonth: month };

/** Coins, rewards, the shop and demo plan purchases for the seed data source. */
export const createSeedShop = ({
  readState,
  writeState,
  today,
  fixtures,
  outcomeOf,
  memberGroups,
  dateOf,
  roll,
}: ShopDeps) => {
  const entitlements = (): Entitlements => {
    const state = readState();
    return {
      isPro: state.isPro,
      groupProGroupId: state.groupProGroupId,
      statsPacks: state.statsPacks,
      streakShields: state.streakShields,
      doubleCheckIns: state.doubleCheckIns,
      deepStatsFixtureIds: state.deepStatsFixtureIds,
      ownedItemIds: state.ownedItemIds,
      equipped: state.equipped,
      groupPerks: state.groupPerks,
      starterPackAvailable: !state.hasPaid,
    };
  };

  const settledMatchesOf = (state: SeedPlayerState) =>
    fixtures().flatMap((fixture) => {
      const outcome = outcomeOf(fixture.id);
      const picks = state.myPicks[fixture.id];
      if (!outcome || !picks || !Object.keys(picks).length) return [];
      return [
        {
          fixtureId: fixture.id,
          title: `${fixture.home.name} v ${fixture.away.name}`,
          rightPicks: settlePicks(fixture, outcome, picks).right,
          kickoffAt: fixture.kickoffAt,
        },
      ];
    });

  /** A match called today, or a game finished today. */
  const hasPlayedToday = (state: SeedPlayerState): boolean => {
    const date = today();
    return (
      Object.entries(state.pickDates).some(
        ([fixtureId, day]) => day === date && Object.keys(state.myPicks[fixtureId] ?? {}).length > 0,
      ) ||
      GAME_IDS.some((game) => {
        const best = state.gamePlays[`${date}|${game}`];
        return best !== undefined && countsForStreak(game, best);
      })
    );
  };

  const rewards = (): Rewards => {
    const state = readState();
    const settledMatches = settledMatchesOf(state);
    const checkedInToday = state.lastCheckInDate === today();
    const rows = rewardRows({
      checkedInToday,
      streakDays: state.streakDays,
      claimedIds: state.claimedRewardIds,
      settledMatches,
      doubleCheckIn: state.doubleCheckIns > 0,
    });
    return { rows, streakDays: state.streakDays, checkedInToday };
  };

  const checkIn = (state: SeedPlayerState): SeedPlayerState => {
    const date = today();
    const { streakDays, usedShield } = nextStreak({
      streakDays: state.streakDays,
      daysSinceLastCheckIn: state.lastCheckInDate ? daysBetween(state.lastCheckInDate, date) : null,
      shields: state.streakShields,
    });
    const doubled = state.doubleCheckIns > 0;
    const broke = streakDays === 1 && state.streakDays > 1 && !usedShield;
    return {
      ...withLedger(state, doubled ? COIN_REWARDS.dailyCheckIn * 2 : COIN_REWARDS.dailyCheckIn),
      streakDays,
      lastCheckInDate: date,
      checkIns: state.checkIns + 1,
      streakShields: usedShield ? state.streakShields - 1 : state.streakShields,
      brokenStreak: broke ? { days: state.streakDays, brokenOn: date } : state.brokenStreak,
      doubleCheckIns: doubled ? state.doubleCheckIns - 1 : state.doubleCheckIns,
    };
  };

  /** Today's check-in, the first time the player has done something that counts. */
  const withAutoCheckIn = (state: SeedPlayerState): SeedPlayerState =>
    state.lastCheckInDate !== today() && hasPlayedToday(state) ? checkIn(state) : state;

  const missions = (): MissionRow[] => {
    const state = readState();
    const date = today();
    const monday = weekStartOf(date);
    const isThisWeek = (day: string) => day >= monday && day <= date;
    const pickDates = Object.entries(state.pickDates)
      .filter(([fixtureId]) => Object.keys(state.myPicks[fixtureId] ?? {}).length)
      .map(([, day]) => day);
    const plays = Object.entries(state.gamePlays).map(([key, best]) => {
      const [day = '', game = ''] = key.split('|');
      return { day, game, best };
    });
    const bestAt = (game: GameId) =>
      plays.reduce((best, play) => (play.game === game ? Math.max(best, play.best) : best), 0);
    return missionRows({
      today: date,
      claimedIds: state.claimedRewardIds,
      counts: {
        today: {
          matchesPicked: pickDates.filter((day) => day === date).length,
          messagesSent: Object.values(state.messages)
            .flat()
            .filter((message) => message.author === YOU && dateOf(message.sentAt) === date).length,
          gamesPlayed: plays.filter((play) => play.day === date).length,
          gameBests: Object.fromEntries(
            plays.filter((play) => play.day === date).map((play) => [play.game, play.best]),
          ),
        },
        week: {
          matchesPicked: pickDates.filter(isThisWeek).length,
          rightPicks: settledMatchesOf(state)
            .filter((match) => isThisWeek(dateOf(match.kickoffAt)))
            .reduce((sum, match) => sum + match.rightPicks, 0),
          gameDays: new Set(plays.filter((play) => isThisWeek(play.day)).map((play) => play.day)).size,
        },
        ever: {
          matchesPicked: Object.values(state.myPicks).filter((picks) => Object.keys(picks).length).length,
          privateGroups:
            state.createdGroups.length +
            memberGroups().filter((group) => state.joinedGroupIds.includes(group.id)).length,
          seasonPicks: Object.keys(state.seasonPicks).length,
          hasClub: state.favouriteClub ? 1 : 0,
          bestPenalties: bestAt('penalties'),
          bestKeepyUps: bestAt('keepy-ups'),
        },
      },
    });
  };

  const recordGamePlay = async (game: GameId, score: number): Promise<number> => {
    const { max, coinTarget } = GAME_RULES[game];
    if (!Number.isInteger(score) || score < 0 || score > max)
      throw new ShopRuleError('That score can’t be saved');
    const key = `${today()}|${game}`;
    const rewardId = `game:${key}`;
    const base =
      score >= coinTarget && !readState().claimedRewardIds.includes(rewardId) ? GAME_REWARD_COINS : 0;
    const earned = base + (base ? bonusFor(base, roll()).bonus : 0);
    writeState((state) => {
      const next = {
        ...state,
        gamePlays: { ...state.gamePlays, [key]: Math.max(score, state.gamePlays[key] ?? 0) },
      };
      return withAutoCheckIn(
        earned
          ? { ...withLedger(next, earned), claimedRewardIds: [...next.claimedRewardIds, rewardId] }
          : next,
      );
    });
    return earned;
  };

  const claimMission = (claimId: string): number => {
    const row = missions().find((candidate) => candidate.claimId === claimId);
    if (!row || row.status !== 'available') throw new ShopRuleError('That reward isn’t ready to claim');
    const paid = row.coins + bonusFor(row.coins, roll()).bonus;
    writeState((state) => ({
      ...withLedger(state, paid),
      claimedRewardIds: [...state.claimedRewardIds, claimId],
    }));
    return paid;
  };

  const claimReward = async (rewardId: string): Promise<number> => {
    if (rewardId.startsWith(MISSION_PREFIX)) return claimMission(rewardId);
    const row = rewards().rows.find((candidate) => candidate.id === rewardId);
    if (!row || row.status !== 'available') throw new ShopRuleError('That reward isn’t ready to claim');
    const paid = row.coins + bonusFor(row.coins, roll()).bonus;
    writeState((state) => ({
      ...withLedger(state, paid),
      claimedRewardIds: [...state.claimedRewardIds, rewardId],
    }));
    return paid;
  };

  const getRepairableStreak = async (): Promise<BrokenStreak | null> =>
    repairableStreak(readState().brokenStreak, today());

  /** Wins back a streak that broke today or yesterday: the old run plus the day it broke on. */
  const repairStreak = async (): Promise<number> => {
    const broken = repairableStreak(readState().brokenStreak, today());
    if (!broken) throw new ShopRuleError('There’s no streak to repair');
    const restored = broken.days + 1;
    writeState((state) => ({
      ...withLedger(state, -STREAK_REPAIR_PRICE),
      streakDays: restored,
      brokenStreak: null,
    }));
    return restored;
  };

  const seasonPass = (): SeasonPassView => {
    const state = readState();
    const xp = passXp({
      matchesPicked: Object.values(state.myPicks).filter((picks) => Object.keys(picks).length).length,
      rightPicks: settledMatchesOf(state).reduce((sum, match) => sum + match.rightPicks, 0),
      checkIns: state.checkIns,
    });
    return seasonPassView({
      xp,
      claimedIds: state.passClaimIds,
      hasPro: state.isPro || state.groupProGroupId !== null,
    });
  };

  /** Gives one pass reward inside a state change. An item already owned pays its price in coins. */
  const withPassReward = (state: SeedPlayerState, reward: PassReward): SeedPlayerState => {
    switch (reward.kind) {
      case 'coins':
        return withLedger(state, reward.coins);
      case 'helper':
        return reward.itemId === 'h-shield'
          ? { ...state, streakShields: state.streakShields + 1 }
          : { ...state, statsPacks: state.statsPacks + 1 };
      case 'item':
        return state.ownedItemIds.includes(reward.itemId)
          ? withLedger(state, passItemRefund(reward.itemId))
          : { ...state, ownedItemIds: [...state.ownedItemIds, reward.itemId] };
      default:
        return assertNever(reward);
    }
  };

  const claimPassReward = async (track: PassTrack, tier: number): Promise<PassReward> => {
    const cell = seasonPass().tiers.find((row) => row.tier === tier)?.[track];
    const reward = passRewardAt(track, tier);
    if (!cell || !reward) throw new ShopRuleError('That pass reward doesn’t exist');
    if (cell.status === 'needs_pro') throw new ShopRuleError('The Pro track comes with Hunch Pro');
    if (cell.status !== 'available') throw new ShopRuleError('That pass reward isn’t ready to claim');
    writeState((state) => ({
      ...withPassReward(state, reward),
      passClaimIds: [...state.passClaimIds, passClaimId(track, tier)],
    }));
    return reward;
  };

  const privateGroupFor = (groupId: string | null): Group => {
    const group = memberGroups().find((candidate) => candidate.id === groupId);
    if (!group || group.kind !== 'private')
      throw new ShopRuleError('Group perks belong to one of your private groups');
    return group;
  };

  const buyItem = async (itemId: string, groupId: string | null): Promise<void> => {
    const item = shopItemById(itemId);
    if (!item) throw new ShopRuleError('That item isn’t in the shop');
    const state = readState();
    switch (item.category) {
      case 'group': {
        const group = privateGroupFor(groupId);
        const perks = state.groupPerks[group.id] ?? [];
        if (state.groupProGroupId === group.id || perks.includes(item.id))
          throw new ShopRuleError('That perk is already on');
        writeState((current) => ({
          ...withLedger(current, -item.price),
          groupPerks: { ...current.groupPerks, [group.id]: [...perks, item.id] },
        }));
        return;
      }
      case 'help':
        writeState((current) => ({
          ...withLedger(current, -item.price),
          statsPacks: item.id === 'h-stats' ? current.statsPacks + 1 : current.statsPacks,
          streakShields: item.id === 'h-shield' ? current.streakShields + 1 : current.streakShields,
          doubleCheckIns: item.id === 'h-double' ? current.doubleCheckIns + 1 : current.doubleCheckIns,
        }));
        return;
      case 'look':
      case 'chat':
        if (state.ownedItemIds.includes(item.id)) throw new ShopRuleError('You already own that');
        writeState((current) => ({
          ...withLedger(current, -item.price),
          ownedItemIds: [...current.ownedItemIds, item.id],
          // A new look goes straight on.
          equipped:
            item.category === 'look' ? { ...current.equipped, [item.slot]: item.id } : current.equipped,
        }));
        return;
      default:
        return assertNever(item);
    }
  };

  const toggleLook = async (itemId: string): Promise<void> => {
    const item = shopItemById(itemId);
    const state = readState();
    if (!item || item.category !== 'look' || !state.ownedItemIds.includes(itemId))
      throw new ShopRuleError('You don’t own that look');
    writeState((current) => {
      const { [item.slot]: worn, ...others } = current.equipped;
      return { ...current, equipped: worn === itemId ? others : { ...others, [item.slot]: itemId } };
    });
  };

  const applyDemoPurchase = async (purchase: DemoPurchase): Promise<void> => {
    switch (purchase.kind) {
      case 'coin_pack': {
        const pack = coinPackById(purchase.packId);
        if (!pack) throw new ShopRuleError('Unknown coin pack');
        if (pack.itemId && readState().hasPaid)
          throw new ShopRuleError('The starter pack is for your first purchase only');
        const { itemId } = pack;
        writeState((state) => ({
          ...withLedger(state, pack.coins),
          hasPaid: true,
          ...(itemId && !state.ownedItemIds.includes(itemId)
            ? { ownedItemIds: [...state.ownedItemIds, itemId] }
            : {}),
        }));
        return;
      }
      case 'pro':
        if (readState().isPro) return;
        writeState((state) => ({
          ...withMonthlyGrant(state, today().slice(0, 7)),
          isPro: true,
          hasPaid: true,
        }));
        return;
      case 'group_pro': {
        const group = privateGroupFor(purchase.groupId);
        if (readState().groupProGroupId)
          throw new ShopRuleError('Group Pro is already on for one of your groups. Cancel it first.');
        writeState((state) => ({
          ...withMonthlyGrant(state, today().slice(0, 7)),
          groupProGroupId: group.id,
          hasPaid: true,
        }));
        return;
      }
      case 'cancel_pro':
        writeState((state) => ({ ...state, isPro: false }));
        return;
      case 'cancel_group_pro':
        writeState((state) => ({ ...state, groupProGroupId: null }));
        return;
      default:
        return assertNever(purchase);
    }
  };

  return {
    entitlements,
    getRewards: async () => rewards(),
    getSeasonPass: async () => seasonPass(),
    claimPassReward,
    claimReward,
    getRepairableStreak,
    repairStreak,
    getMissions: async () => missions(),
    recordGamePlay,
    withAutoCheckIn,
    buyItem,
    toggleLook,
    applyDemoPurchase,
  };
};

/** Group perks a group has: everything with Group Pro, otherwise the ones bought for it. */
export const activePerks = (entitlements: Entitlements, groupId: string): string[] =>
  entitlements.groupProGroupId === groupId
    ? shopItemsIn('group').map((item) => item.id)
    : [...(entitlements.groupPerks[groupId] ?? [])];

const assertNever = (value: never): never => {
  throw new Error(`Unhandled case: ${JSON.stringify(value)}`);
};
