import {
  BANKER_MULTIPLIER,
  MAX_PICKS_PER_MATCH,
  MAX_WIN_POINTS,
  MISS_POINTS,
  winPoints,
} from '@hunch/markets';
import {
  DIVISION_SIZE,
  HEAD_TO_HEAD_POINTS,
  MAX_RULE_POINTS,
  PROMOTION_PLACES,
  RELEGATION_PLACES,
  UPSET_BONUS_POINTS,
  UPSET_MAX_SHARE,
  UPSET_MIN_PICKERS,
} from '@hunch/scoring';

export type TourStep = {
  /** The page this step is shown on. */
  readonly path: '/home' | '/today' | '/chat' | '/table' | '/slips';
  readonly title: string;
  readonly body: readonly string[];
  /** What to highlight. Several matches are highlighted as one area; none centres the card. */
  readonly target?: string;
  /** The target is part of the frame (header, tabs, floating button), so the page isn't scrolled to it. */
  readonly isPinned?: boolean;
};

const tour = (name: string): string => `[data-tour="${name}"]`;

/**
 * The first-visit walk through the app: what Hunch is, Home section by section, the
 * other pages, then how points are worked out. The numbers come from the scoring
 * code, so the tour can't drift from what the table does.
 */
export const TOUR_STEPS: readonly TourStep[] = [
  {
    path: '/home',
    title: 'Welcome to Hunch',
    body: [
      'A football prediction game you play with your friends. Call what happens in real matches and see who knows the game best.',
      'No odds, no stakes, no money on any pick.',
    ],
  },
  {
    path: '/home',
    target: tour('group-switcher'),
    isPinned: true,
    title: 'Your group',
    body: [
      'Everything you see belongs to one group: Global is everyone on Hunch, private groups are you and your friends. Switch, join or create one here, and invite friends with your group’s code.',
    ],
  },
  {
    path: '/home',
    target: tour('today'),
    title: 'Home',
    body: [
      'Your group at a glance: tap any card to open it. This one shows the matches still open for picks. Further down are recent results, your run of right picks and the real league tables.',
    ],
  },
  {
    path: '/home',
    target: tour('season'),
    title: 'Season predictions',
    body: [
      'League winners, top four, Golden Boot, Ballon d’Or and more. Right calls add big points to your table. They close on a set date.',
    ],
  },
  {
    path: '/home',
    target: ['missions', 'check-in', 'coins', 'badges', 'pass'].map(tour).join(', '),
    title: 'Games and rewards',
    body: [
      'Missions, mini games, a daily quiz and a check-in streak. They earn you coins, badges and season pass XP.',
      'Coins buy looks and extras. You can never stake them on a pick.',
    ],
  },
  {
    path: '/home',
    target: ['group-table', 'head-to-head', 'division'].map(tour).join(', '),
    title: 'Where you stand',
    body: [
      'Your group’s table, a one-on-one match against a different player each week, and your division. The Table tab has them in full.',
    ],
  },
  {
    path: '/today',
    target: tour('tab-today'),
    isPinned: true,
    title: 'Today: make your picks',
    body: [
      'Open a match to call the result, goals, scorers, corners, cards and more. Picks can change until the match locks, at kick-off at the latest.',
      'Each match has a Stats tab with form and head-to-head, and Live matches shows the games in play.',
    ],
  },
  {
    path: '/today',
    target: tour('slip'),
    isPinned: true,
    title: 'Your Hunch Slip',
    body: [
      'New picks collect here. Open it to save them, because unsaved picks don’t count. Saved ones are under the Hunch Slips tab.',
    ],
  },
  {
    path: '/chat',
    target: tour('tab-chat'),
    isPinned: true,
    title: 'Chat',
    body: ['Banter with your group: messages, stickers, gifts and your slips.'],
  },
  {
    path: '/chat',
    target: ['top-streak', 'top-coins', 'top-account'].map(tour).join(', '),
    isPinned: true,
    title: 'Along the top',
    body: ['Your streak, your coins and the shop, and your account: profile, character and settings.'],
  },
  {
    path: '/table',
    title: 'How points work: each pick',
    body: [
      'Settled at full time. The less likely a pick, the more it wins when it comes in.',
      `A 70% favourite wins ${winPoints(0.7)} points, a 50/50 call ${winPoints(0.5)}, a 1-in-10 long shot ${winPoints(0.1)}. The most one pick can win is ${MAX_WIN_POINTS}.`,
      `A wrong pick loses ${MISS_POINTS}. A void pick, such as draw no bet on a draw, scores nothing.`,
      `Up to ${MAX_PICKS_PER_MATCH} picks a match. Make one your Banker and it counts ×${BANKER_MULTIPLIER}, win or lose.`,
    ],
  },
  {
    path: '/table',
    title: 'Your week, divisions and head-to-head',
    body: [
      `Points add up by the week, and a week never counts below zero. A private group can weight each type of pick from ×0 to ×${MAX_RULE_POINTS}.`,
      `Divisions hold up to ${DIVISION_SIZE} players. Each week the top ${PROMOTION_PLACES} go up and the bottom ${RELEGATION_PLACES} go down.`,
      `In your division, a right pick backed by under ${UPSET_MAX_SHARE * 100}% of players (at least ${UPSET_MIN_PICKERS} must have picked that market) earns ${UPSET_BONUS_POINTS} bonus points.`,
      `Head-to-head: beat your opponent’s week for ${HEAD_TO_HEAD_POINTS.win} points, draw for ${HEAD_TO_HEAD_POINTS.draw}.`,
    ],
  },
];
