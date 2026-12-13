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
  | 'invite_welcome'
  | 'first_pick'
  | 'season_reward'
  | 'shop_item'
  | 'gift_sent'
  | 'stats_pack'
  | 'pass_reward'
  | 'mission_reward'
  | 'game_reward';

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

/** What the player has paid for that changes what they can see. Never what they can win. */
export type Entitlements = {
  readonly isPro: boolean;
  /** The private group the player pays Group Pro for, if any. */
  readonly groupProGroupId: string | null;
  readonly statsPacks: number;
  readonly streakShields: number;
  /** Double check-in helpers in the pack: each doubles the next daily check-in. */
  readonly doubleCheckIns: number;
  /** Fixtures whose deep stats were unlocked with a stats pack or coins. */
  readonly deepStatsFixtureIds: readonly string[];
  /** Shop items the player owns: looks and sticker packs. */
  readonly ownedItemIds: readonly string[];
  /** The look item worn in each slot. */
  readonly equipped: Readonly<Partial<Record<LookSlot, string>>>;
  /** Group perks bought with coins, per group. Group Pro adds all of them on top. */
  readonly groupPerks: Readonly<Record<string, readonly string[]>>;
  /** True until the player's first payment: the one-time starter pack is on offer. */
  readonly starterPackAvailable: boolean;
};
