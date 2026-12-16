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
/** Coins for one hint in a mini game. Dear on purpose: a game's own reward is 2 coins. */
export const GAME_HINT_PRICE = 50;
/** The starter pack's rate: 250 coins for ₦200. */
const STARTER_COINS_PER_NAIRA = 1.25;

export const rightPicksReward = (rightPicks: number): number =>
  Math.max(0, rightPicks) * COIN_REWARDS.perRightPick;

export const isStreakBonusDue = (streakDays: number, alreadyClaimed: boolean): boolean =>
  !alreadyClaimed && streakDays >= STREAK_BONUS_DAYS;

/** Extra coins per naira compared with the starter rate, as a whole percentage. */
export const coinPackBonusPercent = (coins: number, priceNaira: number): number =>
  Math.round((coins / (priceNaira * STARTER_COINS_PER_NAIRA) - 1) * 100);

/** Coins to win back a streak that broke in the last day or two. Dear enough that a shield is the better buy. */
export const STREAK_REPAIR_PRICE = 100;
/** Only streaks this long are worth repairing. */
export const STREAK_REPAIR_MIN_DAYS = 3;
/** A broken streak can be repaired on the day it breaks and the day after. */
export const STREAK_REPAIR_WINDOW_DAYS = 1;

export type BrokenStreak = { readonly days: number; readonly brokenOn: string };

const DAY_MS = 24 * 60 * 60 * 1000;

/** The streak a player can still win back for STREAK_REPAIR_PRICE, or null. Dates are YYYY-MM-DD. */
export const repairableStreak = (broken: BrokenStreak | null, today: string): BrokenStreak | null => {
  if (!broken || broken.days < STREAK_REPAIR_MIN_DAYS) return null;
  const age = Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${broken.brokenOn}T00:00:00Z`)) / DAY_MS);
  return age >= 0 && age <= STREAK_REPAIR_WINDOW_DAYS ? broken : null;
};

/**
 * Surprise in the size of a reward, never in whether it comes. The base is always paid;
 * a roll from 0 up to (not including) 1 decides the extra on top.
 */
export const BONUS_TIERS = [
  { below: 0.6, multiplier: 0, label: null },
  { below: 0.85, multiplier: 0.5, label: 'Nice bonus' },
  { below: 0.97, multiplier: 1, label: 'Double up' },
  { below: 1, multiplier: 3, label: 'Jackpot' },
] as const;

export type RewardBonus = { readonly bonus: number; readonly label: string | null };

export const bonusFor = (base: number, roll: number): RewardBonus => {
  const tier = BONUS_TIERS.find((candidate) => roll < candidate.below) ?? BONUS_TIERS[0];
  return { bonus: Math.round(base * tier.multiplier), label: tier.label };
};

/** The name of the tier that paid this bonus on this base, for the reveal. Null when there was none. */
export const bonusLabel = (base: number, bonus: number): string | null =>
  bonus > 0
    ? (BONUS_TIERS.find((tier) => tier.multiplier > 0 && Math.round(base * tier.multiplier) === bonus)?.label ??
      'Bonus')
    : null;
