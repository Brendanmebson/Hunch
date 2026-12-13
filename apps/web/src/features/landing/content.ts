import type { CountryCode } from '@/lib/countries';
import type { LeagueName } from '@/lib/football-logos';

/** Landing page copy and sample data, kept in one place so it can be reviewed and edited as writing. */
export const NAV_LINKS = [
  { label: 'How it works', href: '/how-it-works' },
  { label: 'Leagues', href: '/#leagues' },
  { label: 'Markets', href: '/markets' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'FAQ', href: '/faq' },
] as const;

/** Intro copy for the marketing pages that have their own URL. */
export const PAGE_HERO = {
  howItWorks: {
    title: 'How a Hunch week works',
    body: 'Three steps from kick-off to full time. Everything else is banter.',
  },
  markets: {
    title: 'Every market, no odds',
    body: 'Result, goals, scorers, corners, cards. Pick as many as you like, and nobody stakes a thing.',
  },
  pricing: {
    title: 'Plans for your group',
    body: 'Calls, groups, tables and chat stay free. Pro and Group add extras, and coins never cash out.',
  },
  faq: {
    title: 'Frequently asked',
    body: 'The things people ask before their first group call.',
  },
} as const;

export const HERO = {
  headline: 'Call every match with friends – no odds, no stakes',
  subline: 'Pick any market, see what your group thinks, and climb the table.',
  cta: 'Open Hunch',
  ctaHref: '/today',
} as const;

export const LEAGUE_STRIP = {
  label: 'Fixtures from',
  leagues: [
    'Premier League',
    'La Liga',
    'Serie A',
    'Bundesliga',
    'Ligue 1',
    'Champions League',
    'Europa League',
    'Eredivisie',
    'Primeira Liga',
    'Süper Lig',
    'Saudi Pro League',
    'MLS',
    'Brasileirão',
    'Liga MX',
  ] satisfies readonly LeagueName[],
} as const;

export const ADVANTAGES_TITLE = 'What your group gets';

export const ADVANTAGES = [
  {
    id: 'calls',
    title: 'Group calls, live',
    body: "See what your friends think on every match, updated as they pick, with the score once it's on.",
  },
  {
    id: 'markets',
    title: 'Every market, no odds',
    body: 'Result, goals, scorers, corners, cards. Pick as many as you like. Nobody stakes a thing.',
  },
  {
    id: 'tables',
    title: 'Tables and banter',
    body: 'Points at full time, a table for every group, and a private chat for the gloating after.',
  },
] as const;

export const STEPS_SECTION = {
  title: 'Three steps to kick-off',
  steps: [
    {
      title: 'Start a group',
      body: 'Make one for your WhatsApp crew, office or church team and share the invite code. Or just play in Global.',
      detail: 'MDC-4K2',
    },
    {
      title: 'Make your calls',
      body: 'Pick any markets on any match before kick-off. Picks lock the second the ref blows, for everyone.',
      detail: 'Locks at kick-off',
    },
    {
      title: 'Points at full time',
      body: 'Every right pick scores. The table updates at the final whistle, and the chat takes it from there.',
      detail: '+3 pts',
    },
  ],
} as const;

type SampleTeam = { readonly name: string; readonly colour: string };

export type SampleFixture = {
  readonly id: string;
  readonly league: LeagueName;
  readonly kickoff: string;
  readonly home: SampleTeam;
  readonly away: SampleTeam;
  /** Share of the group's result picks: home, draw, away. Adds up to 100. */
  readonly split: readonly [number, number, number];
  readonly topCall: string;
  readonly calls: number;
};

export const FIXTURES_SECTION = {
  title: "This weekend's big calls",
  body: 'How one group has called the weekend so far. Yours sees its own split, live.',
  cta: 'See every fixture',
} as const;

export const SAMPLE_FIXTURES: readonly SampleFixture[] = [
  {
    id: 'liv-mci',
    league: 'Premier League',
    kickoff: 'Sat 17:30',
    home: { name: 'Liverpool', colour: '#c8102e' },
    away: { name: 'Man City', colour: '#6cabdd' },
    split: [44, 21, 35],
    topCall: 'Both teams to score · 81%',
    calls: 214,
  },
  {
    id: 'rma-ath',
    league: 'La Liga',
    kickoff: 'Sat 20:00',
    home: { name: 'Real Madrid', colour: '#e0e0e0' },
    away: { name: 'Athletic Club', colour: '#ee2523' },
    split: [71, 18, 11],
    topCall: 'Real Madrid win · 71%',
    calls: 168,
  },
  {
    id: 'int-nap',
    league: 'Serie A',
    kickoff: 'Sun 19:45',
    home: { name: 'Inter', colour: '#0068a8' },
    away: { name: 'Napoli', colour: '#12a0d7' },
    split: [48, 30, 22],
    topCall: 'Under 2.5 goals · 62%',
    calls: 139,
  },
  {
    id: 'bvb-rbl',
    league: 'Bundesliga',
    kickoff: 'Sat 17:30',
    home: { name: 'Dortmund', colour: '#f2d200' },
    away: { name: 'RB Leipzig', colour: '#dd0741' },
    split: [52, 20, 28],
    topCall: 'Over 2.5 goals · 77%',
    calls: 121,
  },
  {
    id: 'psg-lyo',
    league: 'Ligue 1',
    kickoff: 'Sun 20:45',
    home: { name: 'PSG', colour: '#004170' },
    away: { name: 'Lyon', colour: '#c8102e' },
    split: [74, 15, 11],
    topCall: 'PSG win · 74%',
    calls: 97,
  },
  {
    id: 'bar-sev',
    league: 'La Liga',
    kickoff: 'Sun 21:00',
    home: { name: 'Barcelona', colour: '#a50044' },
    away: { name: 'Sevilla', colour: '#d8001e' },
    split: [68, 17, 15],
    topCall: 'Barcelona win · 68%',
    calls: 186,
  },
];

/**
 * A sample pick drawn the way the app shows it: club crests, player photos and icons
 * in place of names, with the line or score set big.
 */
export type PickPart =
  | { readonly kind: 'club'; readonly name: string; readonly colour: string }
  | { readonly kind: 'face'; readonly name: string; readonly src: string }
  | { readonly kind: 'icon'; readonly icon: 'goal' | 'corner' | 'red-card' | 'header' }
  | { readonly kind: 'big'; readonly text: string }
  | { readonly kind: 'word'; readonly text: string };

const CLUB_COLOURS = { Liverpool: '#c8102e', 'Man City': '#6cabdd' } as const;
/** Player photos from API-Football, the same feed the app's player markets use. */
const PLAYER_PHOTOS = {
  Salah: 'https://media.api-sports.io/football/players/306.png',
  Haaland: 'https://media.api-sports.io/football/players/1100.png',
} as const;

const club = (name: keyof typeof CLUB_COLOURS): PickPart => ({
  kind: 'club',
  name,
  colour: CLUB_COLOURS[name],
});
const face = (name: keyof typeof PLAYER_PHOTOS): PickPart => ({
  kind: 'face',
  name,
  src: PLAYER_PHOTOS[name],
});
const icon = (name: Extract<PickPart, { kind: 'icon' }>['icon']): PickPart => ({ kind: 'icon', icon: name });
const big = (text: string): PickPart => ({ kind: 'big', text });
const word = (text: string): PickPart => ({ kind: 'word', text });

export const MARKETS_SECTION = {
  title: 'Every market, not just the result',
  body: 'Hundreds of calls on a single match. Pick one or pick twenty. Hunch blocks picks that contradict each other, so a 2–1 can never sit next to "no goal".',
  categories: [
    { name: 'Result', example: 'Liverpool win', pick: [club('Liverpool'), word('Win')] },
    { name: 'Goals', example: 'Over 2.5 goals', pick: [icon('goal'), word('Over'), big('2.5')] },
    {
      name: 'Score',
      example: 'Liverpool 2–1 Man City',
      pick: [club('Liverpool'), big('2–1'), club('Man City')],
    },
    { name: 'Handicap', example: 'Man City +1', pick: [club('Man City'), big('+1')] },
    { name: 'Combos', example: 'Liverpool & GG', pick: [club('Liverpool'), word('&'), big('GG')] },
    { name: 'Goalscorer', example: 'Salah anytime', pick: [face('Salah'), word('Anytime')] },
    { name: 'Players', example: 'Haaland 2+ shots', pick: [face('Haaland'), big('2+'), word('Shots')] },
    { name: 'Corners', example: 'Over 9.5 corners', pick: [icon('corner'), word('Over'), big('9.5')] },
    { name: 'Cards', example: 'Red card shown', pick: [icon('red-card'), word('Red')] },
    { name: 'Specials', example: 'Header goal', pick: [icon('header'), word('Header goal')] },
  ],
} as const;

export const LEAGUES_SECTION = {
  title: 'For fans of every league',
  body: 'Premier League to MLS, La Liga to the Saudi Pro League. Follow the matches your group cares about.',
} as const;

export const GROUP_SECTION = {
  title: 'Bragging rights, settled at full time',
  body: 'Every private group gets its own table and its own chat. Banter only, no money talk.',
  groupName: 'Matchday Crew',
} as const;

type SixNames = readonly [string, string, string, string, string, string];

/** First names for the sample group, so it looks like the visitor's own friends. */
const GROUP_NAMES: Readonly<Record<CountryCode, SixNames>> = {
  NG: ['Tobi', 'Chidi', 'Dayo', 'Emeka', 'Kunle', 'Seun'],
  GH: ['Kwame', 'Kofi', 'Ama', 'Yaw', 'Esi', 'Kojo'],
  KE: ['Brian', 'Wanjiku', 'Otieno', 'Kevin', 'Achieng', 'Mwangi'],
  ZA: ['Thabo', 'Lerato', 'Sipho', 'Pieter', 'Naledi', 'Kagiso'],
  GB: ['Jack', 'Priya', 'Ollie', 'Callum', 'Harry', 'Sophie'],
  US: ['Jake', 'Maria', 'Marcus', 'Tyler', 'Diego', 'Emily'],
  DE: ['Lukas', 'Lena', 'Jonas', 'Felix', 'Leon', 'Mia'],
  ES: ['Pablo', 'Lucía', 'Javi', 'Sergio', 'Álvaro', 'Marta'],
  FR: ['Hugo', 'Chloé', 'Lucas', 'Théo', 'Inès', 'Louis'],
  IT: ['Luca', 'Giulia', 'Marco', 'Matteo', 'Sofia', 'Andrea'],
  INTL: ['Alex', 'Sam', 'Jordan', 'Chris', 'Taylor', 'Max'],
};

/**
 * Profile pictures, mixed like a real group's: a serious photo, a goofy selfie, club
 * crests, emoji and cartoon faces. Portraits are randomuser.me ids in public/avatars/photos.
 */
export type Avatar =
  | { readonly kind: 'photo'; readonly src: string; readonly focus?: string }
  | { readonly kind: 'crest'; readonly club: string }
  | { readonly kind: 'cartoon'; readonly src: string };

const PORTRAITS: Readonly<Record<CountryCode, { readonly serious: number; readonly funny: number }>> = {
  NG: { serious: 80, funny: 55 },
  GH: { serious: 59, funny: 25 },
  KE: { serious: 53, funny: 70 },
  ZA: { serious: 91, funny: 3 },
  GB: { serious: 14, funny: 41 },
  US: { serious: 64, funny: 84 },
  DE: { serious: 52, funny: 27 },
  ES: { serious: 20, funny: 23 },
  FR: { serious: 46, funny: 81 },
  IT: { serious: 33, funny: 39 },
  INTL: { serious: 97, funny: 12 },
};

/** Clubs two members use as their picture: a local favourite and a rival. */
const CREST_PICTURES: Readonly<Record<CountryCode, readonly [string, string]>> = {
  NG: ['Arsenal', 'Chelsea'],
  GH: ['Chelsea', 'Man United'],
  KE: ['Arsenal', 'Man United'],
  ZA: ['Chelsea', 'Liverpool'],
  GB: ['Liverpool', 'Tottenham'],
  US: ['Man City', 'Arsenal'],
  DE: ['Dortmund', 'Bayern'],
  ES: ['Barcelona', 'Real Madrid'],
  FR: ['PSG', 'Marseille'],
  IT: ['Inter', 'AC Milan'],
  INTL: ['Real Madrid', 'Liverpool'],
};

/** "Álvaro" → "alvaro", matching the cartoon file names. */
const fileSlug = (name: string): string =>
  name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const portrait = (id: number): Avatar => ({ kind: 'photo', src: `/avatars/photos/person-${id}.jpg` });
const cartoon = (style: 'fun-emoji' | 'big-smile', name: string): Avatar => ({
  kind: 'cartoon',
  src: `/avatars/cartoons/${style}-${fileSlug(name)}.svg`,
});

/** The viewer: the face-painted fan from the hero photos. */
export const VIEWER_AVATAR: Avatar = { kind: 'photo', src: '/landing/fan-face-paint.jpg', focus: '50% 28%' };

/** Nigeria keeps the prototype's Pidgin banter; everywhere else gets plain English. */
const BANTER = {
  pidgin: {
    lines: [
      'Over 2.5 for Liverpool v Man City na free money',
      'Who still dey back Man City? Make I see una hands',
      'Correct score 2–1, screenshot am',
      'Make we see full time',
    ],
    sticker: 'Na so!',
  },
  english: {
    lines: [
      'Over 2.5 in Liverpool v Man City. Easiest call all weekend',
      'Who’s still backing Man City? Hands up',
      'Correct score 2–1. Screenshot this',
      'See you at full time',
    ],
    sticker: 'Called it!',
  },
} as const;

/** The sample group's table and chat for a country: the viewer sits second, the leader gets the last word. */
type GroupRow = {
  readonly name: string;
  readonly right: number;
  readonly points: number;
  readonly avatar: Avatar;
};
type ChatMessage = {
  readonly from: string;
  readonly time: string;
  readonly text: string;
  readonly avatar: Avatar;
};

export const sampleGroupFor = (
  code: CountryCode,
): {
  readonly table: readonly GroupRow[];
  readonly chat: readonly ChatMessage[];
  readonly sticker: string;
} => {
  const [leader, second, third, fourth, fifth, sixth] = GROUP_NAMES[code];
  const banter = code === 'NG' ? BANTER.pidgin : BANTER.english;
  const [opener, challenge, viewerCall, reply] = banter.lines;
  const photos = PORTRAITS[code];
  const [favouriteClub, rivalClub] = CREST_PICTURES[code];
  const leaderAvatar = portrait(photos.serious);
  return {
    table: [
      { name: leader, right: 31, points: 52, avatar: leaderAvatar },
      { name: 'You', right: 29, points: 47, avatar: VIEWER_AVATAR },
      { name: second, right: 27, points: 44, avatar: { kind: 'crest', club: favouriteClub } },
      { name: third, right: 24, points: 39, avatar: cartoon('fun-emoji', third) },
      { name: fourth, right: 22, points: 35, avatar: portrait(photos.funny) },
    ],
    chat: [
      { from: fifth, time: '08:40', text: opener, avatar: cartoon('big-smile', fifth) },
      { from: sixth, time: '09:05', text: challenge, avatar: { kind: 'crest', club: rivalClub } },
      { from: 'You', time: '09:31', text: viewerCall, avatar: VIEWER_AVATAR },
      { from: leader, time: '09:33', text: reply, avatar: leaderAvatar },
    ],
    sticker: banter.sticker,
  };
};

export const SEASON_SECTION = {
  title: 'Call the whole season',
  body: 'Before a ball is kicked: who wins the league, which club has the Golden Boot winner, the top four and the drop. Settled in May.',
  leagues: [
    {
      league: 'Premier League',
      winner: { name: 'Arsenal', colour: '#ef0107', share: 38 },
      goldenBoot: { name: 'Man City', colour: '#6cabdd' },
      topFour: [
        { name: 'Arsenal', colour: '#ef0107' },
        { name: 'Liverpool', colour: '#c8102e' },
        { name: 'Man City', colour: '#6cabdd' },
        { name: 'Chelsea', colour: '#034694' },
      ],
    },
    {
      league: 'La Liga',
      winner: { name: 'Real Madrid', colour: '#e0e0e0', share: 52 },
      goldenBoot: { name: 'Barcelona', colour: '#a50044' },
      topFour: [
        { name: 'Real Madrid', colour: '#e0e0e0' },
        { name: 'Barcelona', colour: '#a50044' },
        { name: 'Atlético Madrid', colour: '#cb3524' },
        { name: 'Athletic Club', colour: '#ee2523' },
      ],
    },
    {
      league: 'Serie A',
      winner: { name: 'Inter', colour: '#0068a8', share: 41 },
      goldenBoot: { name: 'Napoli', colour: '#12a0d7' },
      topFour: [
        { name: 'Inter', colour: '#0068a8' },
        { name: 'Napoli', colour: '#12a0d7' },
        { name: 'AC Milan', colour: '#fb090b' },
        { name: 'Atalanta', colour: '#1e71b8' },
      ],
    },
  ] satisfies readonly {
    league: LeagueName;
    winner: SampleTeam & { share: number };
    goldenBoot: SampleTeam;
    topFour: readonly SampleTeam[];
  }[],
} as const;

export const PRICING_SECTION = {
  title: 'Free to play. Pro if you want more.',
  body: 'Calls, groups, tables and chat are free for good. Pro adds stats and extras. Coins buy fun stuff and never cash out.',
  plans: [
    {
      id: 'free',
      name: 'Free',
      period: 'for good',
      features: [
        'Every market on every match',
        'Private groups with invite codes',
        'Group tables and chat',
        'Season outrights',
      ],
      cta: 'Start free',
      featured: false,
    },
    {
      id: 'pro',
      name: 'Hunch Pro',
      period: 'a month',
      features: [
        '600 coins every month',
        'Deep stats on every match',
        'Your call accuracy history',
        'Unlimited private groups',
        'PRO tag on your name',
      ],
      cta: 'Go Pro',
      featured: true,
    },
    {
      id: 'group',
      name: 'Group Pro',
      period: 'a month',
      features: [
        'Pro for everyone in one private group',
        'All four group perks for that group',
        '600 coins a month for you',
      ],
      cta: 'Get Group Pro',
      featured: false,
    },
  ],
} as const;

export const FAQ_SECTION = {
  title: 'Questions, answered',
  items: [
    {
      question: 'Is Hunch betting?',
      answer:
        "No. There are no odds and nothing to stake. You can't put coins or money on a pick, and you can't win either from a match. You play for points and the right to talk.",
    },
    {
      question: 'What are coins for?',
      answer:
        'Fun extras: stickers, name looks, badges, chat packs and group perks. Coins only go one way. You can earn or buy them, but they never cash out.',
    },
    {
      question: 'When do picks lock?',
      answer:
        'At kick-off. The lock is enforced on our servers, so nobody can sneak a pick in after the first whistle.',
    },
    {
      question: 'Can my group hide its picks until I pick?',
      answer:
        "Yes. Private groups can turn on hide-until-pick, so you only see the group's call once you've made yours.",
    },
    {
      question: 'Which leagues are on Hunch?',
      answer:
        'The Premier League, La Liga, Serie A, Bundesliga and Ligue 1, the Champions League and Europa League, plus the Eredivisie, Primeira Liga, Süper Lig, Saudi Pro League, MLS, Brasileirão and Liga MX.',
    },
    {
      question: 'How are points scored?',
      answer:
        'Each right pick earns the points shown on its market. Harder calls, like an exact score, are worth more. Void picks, like draw no bet on a draw, score nothing either way.',
    },
  ],
} as const;

export const CLOSING_CTA = {
  title: "Your group's already arguing about Saturday",
  body: 'Settle it on Hunch. Free, no odds, no stakes.',
  cta: 'Open Hunch',
  secondary: 'Join with a code',
  secondaryHref: '/groups?join=1',
} as const;

export const FOOTER_COLUMNS = [
  {
    title: 'Play',
    links: [
      { label: 'Today', href: '/today' },
      { label: 'Season', href: '/season' },
      { label: 'Groups', href: '/groups' },
      { label: 'Table', href: '/table' },
    ],
  },
  {
    title: 'Leagues',
    links: [
      { label: 'Premier League', href: '/today?league=Premier%20League' },
      { label: 'La Liga', href: '/today?league=La%20Liga' },
      { label: 'Serie A', href: '/today?league=Serie%20A' },
      { label: 'Bundesliga', href: '/today?league=Bundesliga' },
    ],
  },
  {
    title: 'Hunch',
    links: [
      { label: 'Pricing', href: '/pricing' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Coins and Pro', href: '/shop' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
    ],
  },
] as const;

export const FOOTER_NOTE = 'No odds. No stakes. Coins are for fun extras and never cash out.';
export const FOOTER_TRADEMARKS = 'Club crests and league logos are trademarks of their owners.';

/** The home screen, shown as the same cards the app opens with. Sample numbers only. */
export const APP_OVERVIEW_SECTION = {
  title: 'Your whole Hunch, on one screen',
  body: 'Today’s matches, your season pass, your group table and your run. Tap any card in the app to go deeper.',
  groupName: 'Matchday Crew',
} as const;

export const DIVISIONS_SECTION = {
  title: 'Start in the Sunday League. Climb to the Top Flight.',
  body: 'Every season you’re placed in a division of 20 by your results. Finish in the top three to move up, or drop a level if the bottom three catch you.',
  /** Top rung first, so the ladder reads like a table. */
  rungs: [
    { tier: 5, note: 'The sharpest calls in the game.' },
    { tier: 4, note: 'Serious picks, serious tables.' },
    { tier: 3, note: 'Where the regulars settle in.' },
    { tier: 2, note: 'Getting the hang of it.' },
    { tier: 1, note: 'Everyone starts here.' },
  ],
} as const;

export const STICKERS_SECTION = {
  title: 'Banter with stickers and gifts',
  body: 'Send a sticker when a pick goes wrong, or a gift when someone’s been right all week. Chat lives in private groups.',
  messages: [
    { name: 'Tobi', sticker: 'GOAL!' },
    { name: 'Ama', sticker: 'Who send you?' },
    { name: 'Brian', sticker: 'Park the bus' },
    { name: 'Ama', sticker: 'Cooked' },
  ],
} as const;
