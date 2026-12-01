/**
 * Why a coin balance changed. Coins only come in through purchases, rewards and
 * Pro grants, and only go out on shop items and gifts. Nothing here touches picks.
 */
export type CoinLedgerReason =
  | 'purchase'
  | 'pro_grant'
  | 'daily_check_in'
  | 'right_picks_reward'
  | 'streak_bonus'
  | 'invite_reward'
  | 'season_reward'
  | 'shop_item'
  | 'gift_sent'
  | 'stats_pack';

export type CoinLedgerEntry = {
  readonly id: string;
  readonly userId: string;
  readonly delta: number;
  readonly reason: CoinLedgerReason;
  readonly reference: string | null;
  readonly createdAt: string;
};

export type ShopCategory = 'look' | 'chat' | 'group' | 'help';
export type LookSlot = 'frame' | 'name' | 'crest' | 'theme';
