import { settlePicks } from '@hunch/markets';
import {
  COIN_PACKS,
  COIN_REWARDS,
  nextStreak,
  STARTING_COINS,
  rewardRows,
  shopItemById,
  shopItemsIn,
} from '@hunch/scoring';
import type { Entitlements, Fixture, Group, Outcome } from '@hunch/types';
import { InsufficientCoinsError, ShopRuleError, type DemoPurchase, type Rewards } from '../data-source';
import type { SeedPlayerState } from './state';

type ShopDeps = {
  readonly readState: () => SeedPlayerState;
  readonly writeState: (change: (state: SeedPlayerState) => SeedPlayerState) => void;
  /** Today's date in Lagos, YYYY-MM-DD. */
  readonly today: () => string;
  readonly fixtures: () => readonly Fixture[];
  readonly outcomeOf: (fixtureId: string) => Outcome | null;
  readonly memberGroups: () => readonly Group[];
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
}: ShopDeps) => {
  const entitlements = (): Entitlements => {
    const state = readState();
    return {
      isPro: state.isPro,
      groupProGroupId: state.groupProGroupId,
      statsPacks: state.statsPacks,
      streakShields: state.streakShields,
      deepStatsFixtureIds: state.deepStatsFixtureIds,
      ownedItemIds: state.ownedItemIds,
      equipped: state.equipped,
      groupPerks: state.groupPerks,
    };
  };

  const rewards = (): Rewards => {
    const state = readState();
    const settledMatches = fixtures().flatMap((fixture) => {
      const outcome = outcomeOf(fixture.id);
      const picks = state.myPicks[fixture.id];
      if (!outcome || !picks || !Object.keys(picks).length) return [];
      return [
        {
          fixtureId: fixture.id,
          title: `${fixture.home.name} v ${fixture.away.name}`,
          rightPicks: settlePicks(fixture, outcome, picks).right,
        },
      ];
    });
    const rows = rewardRows({
      checkedInToday: state.lastCheckInDate === today(),
      streakDays: state.streakDays,
      claimedIds: state.claimedRewardIds,
      settledMatches,
    });
    return { rows, streakDays: state.streakDays };
  };

  const checkIn = (state: SeedPlayerState): SeedPlayerState => {
    const date = today();
    const { streakDays, usedShield } = nextStreak({
      streakDays: state.streakDays,
      daysSinceLastCheckIn: state.lastCheckInDate ? daysBetween(state.lastCheckInDate, date) : null,
      shields: state.streakShields,
    });
    return {
      ...withLedger(state, COIN_REWARDS.dailyCheckIn),
      streakDays,
      lastCheckInDate: date,
      streakShields: usedShield ? state.streakShields - 1 : state.streakShields,
    };
  };

  const claimReward = async (rewardId: string): Promise<number> => {
    const row = rewards().rows.find((candidate) => candidate.id === rewardId);
    if (!row || row.status !== 'available') throw new ShopRuleError('That reward isn’t ready to claim');
    writeState((state) =>
      rewardId === 'check-in'
        ? checkIn(state)
        : {
            ...withLedger(state, row.coins),
            claimedRewardIds: [...state.claimedRewardIds, rewardId],
          },
    );
    return row.coins;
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
        const pack = COIN_PACKS.find((candidate) => candidate.id === purchase.packId);
        if (!pack) throw new ShopRuleError('Unknown coin pack');
        writeState((state) => withLedger(state, pack.coins));
        return;
      }
      case 'pro':
        if (readState().isPro) return;
        writeState((state) => ({ ...withMonthlyGrant(state, today().slice(0, 7)), isPro: true }));
        return;
      case 'group_pro': {
        const group = privateGroupFor(purchase.groupId);
        if (readState().groupProGroupId)
          throw new ShopRuleError('Group Pro is already on for one of your groups. Cancel it first.');
        writeState((state) => ({
          ...withMonthlyGrant(state, today().slice(0, 7)),
          groupProGroupId: group.id,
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
    claimReward,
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
