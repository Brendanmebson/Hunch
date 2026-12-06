import { shopItemById } from './catalogue';
import { wearPieceById } from './avatar';

/**
 * The season pass: ten tiers earned by playing, each with a free reward and a
 * Pro reward. XP only counts taking part (matches picked, right picks, check-ins),
 * so it can't be bought. The server keeps its own copy of these numbers in the
 * season-pass migration and decides every claim.
 */

export const PASS_SEASON = '2026-27';
/** The last day of the pass, in Lagos time. */
export const PASS_LAST_DAY = '2027-05-31';
export const PASS_TIER_XP = 150;

export const PASS_XP = {
  perMatchPicked: 40,
  perRightPick: 15,
  perCheckIn: 10,
} as const;

export type PassTrack = 'free' | 'pro';

export type PassReward =
  | { readonly kind: 'coins'; readonly coins: number }
  /** A look, sticker pack or piece of wardrobe. If the player already owns it, they get its price in coins instead. */
  | { readonly kind: 'item'; readonly itemId: string }
  | { readonly kind: 'helper'; readonly itemId: 'h-shield' | 'h-stats' };

export type PassTier = {
  readonly tier: number;
  readonly free: PassReward;
  readonly pro: PassReward;
};

const coins = (amount: number): PassReward => ({ kind: 'coins', coins: amount });
const item = (itemId: string): PassReward => ({ kind: 'item', itemId });
const helper = (itemId: 'h-shield' | 'h-stats'): PassReward => ({ kind: 'helper', itemId });

export const PASS_TIERS: readonly PassTier[] = [
  { tier: 1, free: coins(60), pro: coins(200) },
  { tier: 2, free: helper('h-stats'), pro: item('st-terrace') },
  { tier: 3, free: item('ex-wristband'), pro: helper('h-shield') },
  { tier: 4, free: helper('h-shield'), pro: coins(300) },
  { tier: 5, free: coins(120), pro: item('nc-yel') },
  { tier: 6, free: item('bg-stadium'), pro: item('ex-glasses') },
  { tier: 7, free: coins(150), pro: coins(400) },
  { tier: 8, free: helper('h-shield'), pro: item('th-night') },
  { tier: 9, free: item('ex-cap'), pro: item('ex-scarf') },
  { tier: 10, free: item('fr-chalk'), pro: item('ex-crown') },
];

export const PASS_MAX_TIER = PASS_TIERS.length;

export type PassXpInput = {
  readonly matchesPicked: number;
  readonly rightPicks: number;
  readonly checkIns: number;
};

export const passXp = ({ matchesPicked, rightPicks, checkIns }: PassXpInput): number =>
  Math.max(0, matchesPicked) * PASS_XP.perMatchPicked +
  Math.max(0, rightPicks) * PASS_XP.perRightPick +
  Math.max(0, checkIns) * PASS_XP.perCheckIn;

export const passTierFor = (xp: number): number => Math.min(PASS_MAX_TIER, Math.floor(xp / PASS_TIER_XP));

/** The id a claim is stored and asked for under: "free-3", "pro-10". */
export const passClaimId = (track: PassTrack, tier: number): string => `${track}-${tier}`;

export type PassRewardStatus = 'claimed' | 'available' | 'locked' | 'needs_pro';

export type PassCell = { readonly reward: PassReward; readonly status: PassRewardStatus };

export type SeasonPassView = {
  readonly season: string;
  readonly lastDay: string;
  readonly xp: number;
  readonly tier: number;
  /** XP earned towards the next tier, and how much that tier needs. Both null once the pass is complete. */
  readonly xpIntoTier: number | null;
  readonly xpForTier: number | null;
  readonly hasPro: boolean;
  readonly tiers: readonly {
    readonly tier: number;
    readonly free: PassCell;
    readonly pro: PassCell;
  }[];
  /** Rewards waiting to be claimed on the tracks the player has. */
  readonly readyCount: number;
};

export const seasonPassView = (input: {
  readonly xp: number;
  readonly claimedIds: readonly string[];
  readonly hasPro: boolean;
}): SeasonPassView => {
  const { xp, claimedIds, hasPro } = input;
  const reached = passTierFor(xp);
  const cell = (track: PassTrack, tier: number, reward: PassReward): PassCell => {
    if (claimedIds.includes(passClaimId(track, tier))) return { reward, status: 'claimed' };
    if (tier > reached) return { reward, status: 'locked' };
    if (track === 'pro' && !hasPro) return { reward, status: 'needs_pro' };
    return { reward, status: 'available' };
  };
  const tiers = PASS_TIERS.map(({ tier, free, pro }) => ({
    tier,
    free: cell('free', tier, free),
    pro: cell('pro', tier, pro),
  }));
  const isComplete = reached >= PASS_MAX_TIER;
  return {
    season: PASS_SEASON,
    lastDay: PASS_LAST_DAY,
    xp,
    tier: reached,
    xpIntoTier: isComplete ? null : xp - reached * PASS_TIER_XP,
    xpForTier: isComplete ? null : PASS_TIER_XP,
    hasPro,
    tiers,
    readyCount: tiers.reduce(
      (count, row) =>
        count + (row.free.status === 'available' ? 1 : 0) + (row.pro.status === 'available' ? 1 : 0),
      0,
    ),
  };
};

export const passRewardAt = (track: PassTrack, tier: number): PassReward | undefined =>
  PASS_TIERS.find((row) => row.tier === tier)?.[track];

/** "30 coins", "Streak shield", "Gold frame". */
export const passRewardLabel = (reward: PassReward): string =>
  reward.kind === 'coins'
    ? `${reward.coins} coins`
    : (shopItemById(reward.itemId)?.name ?? wearPieceById(reward.itemId)?.name ?? reward.itemId);

/** Coins paid in place of an item reward the player already owns. */
export const passItemRefund = (itemId: string): number =>
  shopItemById(itemId)?.price ?? wearPieceById(itemId)?.price ?? 0;
