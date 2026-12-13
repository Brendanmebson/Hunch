import { COIN_REWARDS, STREAK_BONUS_DAYS } from './rewards';

/** Coin packs on the web, priced in naira. Paid through Paystack; coins only ever buy fun extras. */
export const COIN_PACKS = [
  { id: 'pack-250', coins: 250, priceNaira: 200 },
  { id: 'pack-700', coins: 700, priceNaira: 500 },
  { id: 'pack-1500', coins: 1500, priceNaira: 1000 },
  { id: 'pack-4000', coins: 4000, priceNaira: 2500 },
] as const;

export type CoinPack = (typeof COIN_PACKS)[number];

/**
 * One time only, and only before the player's first payment: a little over the
 * regular rate (1.25 coins a naira), plus the Gold frame. It's a small nudge to
 * pay once, not a discount on the coins.
 */
export const STARTER_PACK = {
  id: 'pack-starter',
  coins: 400,
  priceNaira: 300,
  itemId: 'fr-chalk',
} as const;

/** The labels on the coin packs: one marked as the usual pick, the biggest as the best deal. */
export const COIN_PACK_TAGS: Readonly<Record<string, string>> = {
  'pack-1500': 'Most popular',
  'pack-4000': 'Best value',
};

/** Any coin pack Hunch sells, the starter pack included. */
export const coinPackById = (
  packId: string,
):
  | { readonly id: string; readonly coins: number; readonly priceNaira: number; readonly itemId?: string }
  | undefined => (packId === STARTER_PACK.id ? STARTER_PACK : COIN_PACKS.find((pack) => pack.id === packId));

export const PLANS = {
  pro: {
    name: 'Hunch Pro',
    priceNaira: 1500,
    perks: [
      '600 coins every month',
      'Deep stats on every match',
      'Your call accuracy history',
      'Unlimited private groups',
      'PRO tag on your name',
    ],
  },
  groupPro: {
    name: 'Group Pro',
    priceNaira: 4000,
    perks: [
      'Pro for everyone in one private group',
      'All four group perks for that group',
      '600 coins a month for you',
    ],
  },
} as const;

export type BadgeInput = {
  readonly matchesPicked: number;
  /** Consecutive daily check-ins. */
  readonly streakDays: number;
  readonly itemsOwned: number;
  /** The longest run of right picks so far. */
  readonly bestRun?: number;
  /** The season pass tier reached. */
  readonly passTier?: number;
  readonly isPro?: boolean;
};

export type Badge = {
  readonly id: string;
  readonly title: string;
  readonly goal: string;
  readonly progress: number;
  readonly target: number;
  readonly isEarned: boolean;
};

const BADGE_RULES = [
  {
    id: 'first-slip',
    title: 'First slip',
    goal: 'Save picks on a match',
    target: 1,
    measure: (input: BadgeInput) => input.matchesPicked,
  },
  {
    id: 'regular',
    title: 'Regular',
    goal: 'Pick on 5 matches',
    target: 5,
    measure: (input: BadgeInput) => input.matchesPicked,
  },
  {
    id: 'on-a-run',
    title: 'On a run',
    goal: 'Reach a 3-day check-in streak',
    target: 3,
    measure: (input: BadgeInput) => input.streakDays,
  },
  {
    id: 'collector',
    title: 'Collector',
    goal: 'Own 5 shop items',
    target: 5,
    measure: (input: BadgeInput) => input.itemsOwned,
  },
  {
    id: 'season-ticket',
    title: 'Season ticket',
    goal: 'Pick on 20 matches',
    target: 20,
    measure: (input: BadgeInput) => input.matchesPicked,
  },
  {
    id: 'streak-master',
    title: 'Streak master',
    goal: 'Reach a 7-day check-in streak',
    target: 7,
    measure: (input: BadgeInput) => input.streakDays,
  },
  {
    id: 'wardrobe',
    title: 'Wardrobe',
    goal: 'Own 15 shop items',
    target: 15,
    measure: (input: BadgeInput) => input.itemsOwned,
  },
  {
    id: 'hot-hand',
    title: 'Hot hand',
    goal: 'Get 5 right picks in a row',
    target: 5,
    measure: (input: BadgeInput) => input.bestRun ?? 0,
  },
  {
    id: 'unbeaten',
    title: 'Unbeaten',
    goal: 'Get 10 right picks in a row',
    target: 10,
    measure: (input: BadgeInput) => input.bestRun ?? 0,
  },
  {
    id: 'streak-legend',
    title: 'Streak legend',
    goal: 'Reach a 30-day check-in streak',
    target: 30,
    measure: (input: BadgeInput) => input.streakDays,
  },
  {
    id: 'halfway',
    title: 'Halfway there',
    goal: 'Reach tier 5 on the season pass',
    target: 5,
    measure: (input: BadgeInput) => input.passTier ?? 0,
  },
  {
    id: 'pass-champion',
    title: 'Pass champion',
    goal: 'Reach the top of the season pass',
    target: 10,
    measure: (input: BadgeInput) => input.passTier ?? 0,
  },
  {
    id: 'pro-member',
    title: 'Pro member',
    goal: 'Start Hunch Pro',
    target: 1,
    measure: (input: BadgeInput) => (input.isPro ? 1 : 0),
  },
] as const;

export const badgesFor = (input: BadgeInput): Badge[] =>
  BADGE_RULES.map((rule) => {
    const measured = rule.measure(input);
    return {
      id: rule.id,
      title: rule.title,
      goal: rule.goal,
      progress: Math.min(measured, rule.target),
      target: rule.target,
      isEarned: measured >= rule.target,
    };
  });

export type RewardStatus = 'available' | 'claimed' | 'not_yet' | 'locked';

export type RewardRow = {
  /** Stable id the server pays against: "check-in", "right-che-avl", "streak-bonus", "invite", "season". */
  readonly id: string;
  readonly title: string;
  readonly detail: string;
  readonly coins: number;
  readonly status: RewardStatus;
  /** Shown instead of a button when the reward can't be claimed: "Back tomorrow". */
  readonly note: string | null;
};

export type RewardInput = {
  readonly checkedInToday: boolean;
  /** Whether the player has called a match or finished a game today. The check-in waits for it. */
  readonly playedToday: boolean;
  readonly streakDays: number;
  /** A Double check-in helper is in the player's pack: the next check-in pays twice. */
  readonly doubleCheckIn?: boolean;
  readonly claimedIds: readonly string[];
  /** Finished matches the player picked on, with how many picks came in. */
  readonly settledMatches: readonly {
    readonly fixtureId: string;
    readonly title: string;
    readonly rightPicks: number;
  }[];
};

const statusOf = (id: string, canClaim: boolean, claimedIds: readonly string[]): RewardStatus =>
  claimedIds.includes(id) ? 'claimed' : canClaim ? 'available' : 'not_yet';

/**
 * Ways to earn coins, in the prototype's order. Rewards are for taking part:
 * they never depend on staking anything, and coins never turn back into money.
 */
export const rewardRows = ({
  checkedInToday,
  playedToday,
  streakDays,
  claimedIds,
  settledMatches,
  doubleCheckIn = false,
}: RewardInput): RewardRow[] => [
  {
    id: 'check-in',
    title: 'Daily check-in',
    detail: [
      checkedInToday || playedToday ? null : 'Call a match or play a game first',
      doubleCheckIn ? 'Doubled by a Double check-in' : null,
      `Streak: ${streakDays} ${streakDays === 1 ? 'day' : 'days'}`,
    ]
      .filter(Boolean)
      .join(' · '),
    coins: doubleCheckIn ? COIN_REWARDS.dailyCheckIn * 2 : COIN_REWARDS.dailyCheckIn,
    status: checkedInToday || !playedToday ? 'not_yet' : 'available',
    note: checkedInToday ? 'Back tomorrow' : playedToday ? null : 'Play first',
  },
  ...settledMatches.map(({ fixtureId, title, rightPicks }): RewardRow => {
    const id = `right-${fixtureId}`;
    return {
      id,
      title: `Right picks: ${title}`,
      detail: `${rightPicks} right, ${COIN_REWARDS.perRightPick} coins each`,
      coins: rightPicks * COIN_REWARDS.perRightPick,
      status: statusOf(id, rightPicks > 0, claimedIds),
      note: rightPicks > 0 ? null : 'No right picks',
    };
  }),
  {
    id: 'streak-bonus',
    title: `${STREAK_BONUS_DAYS}-day streak bonus`,
    detail: `${Math.min(streakDays, STREAK_BONUS_DAYS)} of ${STREAK_BONUS_DAYS} days`,
    coins: COIN_REWARDS.streakBonus,
    status: statusOf('streak-bonus', streakDays >= STREAK_BONUS_DAYS, claimedIds),
    note: null,
  },
  {
    id: 'invite',
    title: 'Invite a friend',
    detail:
      'Paid when a friend joins with your code and makes their first pick. They get coins too. In this demo, tap to simulate it',
    coins: COIN_REWARDS.inviteFriend,
    status: statusOf('invite', true, claimedIds),
    note: null,
  },
  {
    id: 'season',
    title: 'Finish the season',
    detail: 'Keep picking until the last matchday',
    coins: COIN_REWARDS.finishSeason,
    status: 'locked',
    note: 'Locked until May',
  },
];

/**
 * The streak after a check-in. A missed day resets it to 1, unless a streak
 * shield is spent to keep it going.
 */
export const nextStreak = (input: {
  readonly streakDays: number;
  readonly daysSinceLastCheckIn: number | null;
  readonly shields: number;
}): { readonly streakDays: number; readonly usedShield: boolean } => {
  const { streakDays, daysSinceLastCheckIn, shields } = input;
  if (daysSinceLastCheckIn === null || daysSinceLastCheckIn <= 1)
    return { streakDays: streakDays + 1, usedShield: false };
  if (shields > 0) return { streakDays: streakDays + 1, usedShield: true };
  return { streakDays: 1, usedShield: false };
};
