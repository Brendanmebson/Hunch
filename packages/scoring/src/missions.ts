/**
 * Missions, side quests and what the mini games count for. Like every reward,
 * they pay for taking part: nothing is staked and coins never turn back into
 * money. The database keeps its own copy of the targets and amounts
 * (supabase/migrations/*_missions.sql); change both together.
 */
export const GAME_IDS = [
  'quiz',
  'penalties',
  'keepy-ups',
  'saves',
  'free-kick',
  'dribble',
  'crossbar',
  'mystery-player',
  'football-word',
  'higher-lower',
  'career-path',
  'crest-match',
  'whistle',
  'offside',
  'var',
  'scrambled',
] as const;
export type GameId = (typeof GAME_IDS)[number];

type GameRule = {
  /** The highest score the game accepts, so a bad value can't be stored. */
  readonly max: number;
  /** The score that earns the day's coins for this game. */
  readonly coinTarget: number;
  /** The least that counts towards the streak, so a go left to play itself doesn't. */
  readonly streakMin: number;
};

export const GAME_RULES: Readonly<Record<GameId, GameRule>> = {
  quiz: { max: 10, coinTarget: 6, streakMin: 0 },
  penalties: { max: 5, coinTarget: 3, streakMin: 0 },
  'keepy-ups': { max: 1000, coinTarget: 10, streakMin: 5 },
  saves: { max: 10, coinTarget: 6, streakMin: 3 },
  'free-kick': { max: 5, coinTarget: 3, streakMin: 0 },
  dribble: { max: 1000, coinTarget: 15, streakMin: 5 },
  crossbar: { max: 5, coinTarget: 2, streakMin: 0 },
  // Eight guesses: the sooner it's found the more it scores.
  'mystery-player': { max: 8, coinTarget: 5, streakMin: 0 },
  // Six tries at a five letter word, scored the same way.
  'football-word': { max: 6, coinTarget: 3, streakMin: 0 },
  'higher-lower': { max: 1000, coinTarget: 8, streakMin: 3 },
  'career-path': { max: 5, coinTarget: 3, streakMin: 0 },
  'crest-match': { max: 10, coinTarget: 6, streakMin: 0 },
  whistle: { max: 5, coinTarget: 3, streakMin: 0 },
  offside: { max: 10, coinTarget: 6, streakMin: 0 },
  // Ten replays, five seconds each: a call missed in time is a call lost.
  var: { max: 10, coinTarget: 6, streakMin: 0 },
  scrambled: { max: 5, coinTarget: 3, streakMin: 0 },
};

/** Coins for reaching a game's target, once per game per day. */
export const GAME_REWARD_COINS = 2;

/** What each game is called in a quest. */
export const GAME_LABELS: Readonly<Record<GameId, string>> = {
  quiz: 'the daily quiz',
  penalties: 'Penalty shootout',
  'keepy-ups': 'Keepy-ups',
  saves: 'Goalkeeper',
  'free-kick': 'Free kick',
  dribble: 'Dribble run',
  crossbar: 'Crossbar challenge',
  'mystery-player': 'Mystery player',
  'football-word': 'Football word',
  'higher-lower': 'Higher or lower',
  'career-path': 'Career path',
  'crest-match': 'Crest match',
  whistle: 'Whistle',
  offside: 'Offside',
  var: 'VAR',
  scrambled: 'Scrambled',
};

/** Games in a day's quests. */
export const DAILY_GAME_QUESTS = 2;
export const GAME_QUEST_COINS = 5;
export const GAME_QUEST_PREFIX = 'd-game-';

/** The games a date's quests ask for: the same for everyone, and never the same two days running. */
export const gameQuestsFor = (date: string): GameId[] => {
  const day = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
  const count = GAME_IDS.length;
  const first = (day * 7 + 3) % count;
  const second = (first + 1 + ((day * 5) % (count - 1))) % count;
  return [GAME_IDS[first], GAME_IDS[second]].filter((game): game is GameId => game !== undefined);
};

/** Whether a finished game is enough to unlock the day's check-in. */
export const countsForStreak = (game: GameId, score: number): boolean => score >= GAME_RULES[game].streakMin;

export type MissionKind = 'daily' | 'weekly' | 'quest';

export type MissionCounts = {
  readonly today: {
    readonly matchesPicked: number;
    readonly messagesSent: number;
    readonly gamesPlayed: number;
    /** The best score in each game today. Left out where it can't be told, which hides the game quests. */
    readonly gameBests?: Readonly<Partial<Record<GameId, number>>>;
  };
  readonly week: {
    readonly matchesPicked: number;
    readonly rightPicks: number;
    /** Days this week with at least one game played. */
    readonly gameDays: number;
  };
  readonly ever: {
    readonly matchesPicked: number;
    /** Private groups the player started or joined. */
    readonly privateGroups: number;
    readonly seasonPicks: number;
    readonly hasClub: number;
    readonly bestPenalties: number;
    readonly bestKeepyUps: number;
  };
};

type MissionRule = {
  readonly id: string;
  readonly kind: MissionKind;
  readonly title: string;
  readonly target: number;
  readonly coins: number;
  /** Where to go to do it. */
  readonly href: string;
  readonly measure: (counts: MissionCounts) => number;
};

export const MISSIONS: readonly MissionRule[] = [
  {
    id: 'd-pick',
    kind: 'daily',
    title: 'Call a match',
    target: 1,
    coins: 2,
    href: '/today',
    measure: (counts) => counts.today.matchesPicked,
  },
  {
    id: 'd-chat',
    kind: 'daily',
    title: 'Say something in chat',
    target: 1,
    coins: 1,
    href: '/chat',
    measure: (counts) => counts.today.messagesSent,
  },
  {
    id: 'd-game',
    kind: 'daily',
    title: 'Play a mini game',
    target: 1,
    coins: 2,
    href: '/missions#games',
    measure: (counts) => counts.today.gamesPlayed,
  },
  {
    id: 'w-calls',
    kind: 'weekly',
    title: 'Call 5 matches',
    target: 5,
    coins: 10,
    href: '/today',
    measure: (counts) => counts.week.matchesPicked,
  },
  {
    id: 'w-right',
    kind: 'weekly',
    title: 'Get 6 picks right',
    target: 6,
    coins: 15,
    href: '/slips',
    measure: (counts) => counts.week.rightPicks,
  },
  {
    id: 'w-games',
    kind: 'weekly',
    title: 'Play on 3 different days',
    target: 3,
    coins: 10,
    href: '/missions#games',
    measure: (counts) => counts.week.gameDays,
  },
  {
    id: 's-squad',
    kind: 'quest',
    title: 'Start or join a private group',
    target: 1,
    coins: 20,
    href: '/groups',
    measure: (counts) => counts.ever.privateGroups,
  },
  {
    id: 's-club',
    kind: 'quest',
    title: 'Pick your club',
    target: 1,
    coins: 10,
    href: '/profile',
    measure: (counts) => counts.ever.hasClub,
  },
  {
    id: 's-season',
    kind: 'quest',
    title: 'Make your season picks',
    target: 1,
    coins: 20,
    href: '/season',
    measure: (counts) => counts.ever.seasonPicks,
  },
  {
    id: 's-regular',
    kind: 'quest',
    title: 'Call 25 matches',
    target: 25,
    coins: 50,
    href: '/today',
    measure: (counts) => counts.ever.matchesPicked,
  },
  {
    id: 's-penalties',
    kind: 'quest',
    title: 'Score all 5 penalties',
    target: 5,
    coins: 20,
    href: '/games/penalties',
    measure: (counts) => counts.ever.bestPenalties,
  },
  {
    id: 's-keepy',
    kind: 'quest',
    title: 'Do 20 keepy-ups',
    target: 20,
    coins: 20,
    href: '/games/keepy-ups',
    measure: (counts) => counts.ever.bestKeepyUps,
  },
];

export const MISSION_PREFIX = 'mission:';

export type MissionStatus = 'in_progress' | 'available' | 'claimed';

export type MissionRow = {
  /** What claimReward takes: "mission:d-pick:2026-12-13", "mission:s-club:once". */
  readonly claimId: string;
  readonly kind: MissionKind;
  readonly title: string;
  readonly href: string;
  readonly progress: number;
  readonly target: number;
  readonly coins: number;
  readonly status: MissionStatus;
};

/** The Monday of the week a date (YYYY-MM-DD) falls in. */
export const weekStartOf = (date: string): string => {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
};

const periodOf = (kind: MissionKind, today: string): string =>
  kind === 'daily' ? today : kind === 'weekly' ? weekStartOf(today) : 'once';

/** Today's quests from random games: reach a game's coin target. They change every day. */
const gameQuestRows = (input: {
  readonly bests: Readonly<Partial<Record<GameId, number>>>;
  readonly claimedIds: readonly string[];
  readonly today: string;
}): MissionRow[] =>
  gameQuestsFor(input.today).map((game) => {
    const target = GAME_RULES[game].coinTarget;
    const claimId = `${MISSION_PREFIX}${GAME_QUEST_PREFIX}${game}:${input.today}`;
    const measured = input.bests[game] ?? 0;
    const status: MissionStatus = input.claimedIds.includes(claimId)
      ? 'claimed'
      : measured >= target
        ? 'available'
        : 'in_progress';
    return {
      claimId,
      kind: 'daily',
      title: `Score ${target} in ${GAME_LABELS[game]}`,
      href: game === 'quiz' ? '/quiz' : `/games/${game}`,
      target,
      coins: GAME_QUEST_COINS,
      status,
      progress: status === 'claimed' ? target : Math.min(measured, target),
    };
  });

export const missionRows = (input: {
  readonly counts: MissionCounts;
  readonly claimedIds: readonly string[];
  /** Today's date in Lagos, YYYY-MM-DD. */
  readonly today: string;
}): MissionRow[] => [
  ...MISSIONS.map(({ id, kind, title, href, target, coins, measure }) => {
    const claimId = `${MISSION_PREFIX}${id}:${periodOf(kind, input.today)}`;
    const measured = measure(input.counts);
    const status: MissionStatus = input.claimedIds.includes(claimId)
      ? 'claimed'
      : measured >= target
        ? 'available'
        : 'in_progress';
    return {
      claimId,
      kind,
      title,
      href,
      target,
      coins,
      status,
      progress: status === 'claimed' ? target : Math.min(measured, target),
    };
  }),
  ...(input.counts.today.gameBests
    ? gameQuestRows({ bests: input.counts.today.gameBests, claimedIds: input.claimedIds, today: input.today })
    : []),
];
