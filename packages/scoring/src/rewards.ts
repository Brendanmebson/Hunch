/**
 * Coin rewards. Coins only reward taking part: they are never staked on picks,
 * never paid out per point and never cashed out. The server pays these through
 * the coin ledger; the client only displays them.
 */
export const COIN_REWARDS = {
  dailyCheckIn: 5,
  perRightPick: 3,
  streakBonus: 20,
  inviteFriend: 50,
  finishSeason: 200,
  proMonthlyGrant: 600,
} as const;

/** What a friend gets for joining by invite, paid with the inviter's reward once they make a first pick. */
export const INVITE_WELCOME_COINS = 25;

/** Paid once, the first time a player saves a pick. */
export const FIRST_PICK_COINS = 100;

export const STREAK_BONUS_DAYS = 3;
export const FREE_PRIVATE_GROUP_LIMIT = 3;
export const STARTING_COINS = 100;
/** Coins to unlock deep stats on one match without Pro. */
export const STATS_PACK_PRICE = 150;
/** The starter pack's rate: 250 coins for ₦200. */
const STARTER_COINS_PER_NAIRA = 1.25;

export const rightPicksReward = (rightPicks: number): number =>
  Math.max(0, rightPicks) * COIN_REWARDS.perRightPick;

export const isStreakBonusDue = (streakDays: number, alreadyClaimed: boolean): boolean =>
  !alreadyClaimed && streakDays >= STREAK_BONUS_DAYS;

/** Extra coins per naira compared with the starter rate, as a whole percentage. */
export const coinPackBonusPercent = (coins: number, priceNaira: number): number =>
  Math.round((coins / (priceNaira * STARTER_COINS_PER_NAIRA) - 1) * 100);
