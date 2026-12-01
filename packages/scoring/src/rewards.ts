/**
 * Coin rewards. Coins only reward taking part: they are never staked on picks,
 * never paid out per point and never cashed out. The server pays these through
 * the coin ledger; the client only displays them.
 */
export const COIN_REWARDS = {
  dailyCheckIn: 20,
  perRightPick: 10,
  streakBonus: 50,
  inviteFriend: 100,
  finishSeason: 500,
  proMonthlyGrant: 600,
} as const;

export const STREAK_BONUS_DAYS = 3;
export const FREE_PRIVATE_GROUP_LIMIT = 3;
export const STARTING_COINS = 350;
/** Coins to unlock deep stats on one match without Pro. */
export const STATS_PACK_PRICE = 40;
/** The starter pack's rate: 250 coins for ₦200. */
const STARTER_COINS_PER_NAIRA = 1.25;

export const rightPicksReward = (rightPicks: number): number =>
  Math.max(0, rightPicks) * COIN_REWARDS.perRightPick;

export const isStreakBonusDue = (streakDays: number, alreadyClaimed: boolean): boolean =>
  !alreadyClaimed && streakDays >= STREAK_BONUS_DAYS;

/** Extra coins per naira compared with the starter rate, as a whole percentage. */
export const coinPackBonusPercent = (coins: number, priceNaira: number): number =>
  Math.round((coins / (priceNaira * STARTER_COINS_PER_NAIRA) - 1) * 100);
