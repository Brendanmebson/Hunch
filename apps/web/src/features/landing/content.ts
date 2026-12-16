import { COIN_REWARDS, FIRST_PICK_COINS, GAME_REWARD_COINS, INVITE_WELCOME_COINS } from '@hunch/scoring';
import { winPoints } from '@hunch/markets';
import type { CountryCode } from '@/lib/countries';
import type { LeagueName } from '@/lib/football-logos';

/** Landing page copy and sample data, kept in one place so it can be reviewed and edited as writing. */
export const NAV_LINKS = [
  { label: 'How it works', href: '/how-it-works' },
  { label: 'Leagues & Cups', href: '/#leagues' },
  { label: 'Markets', href: '/markets' },
  { label: 'Games', href: '/#games' },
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
    body: 'Result, goals, scorers, corners, cards. Five picks a match, and nobody stakes a thing.',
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
  subline: 'Pick any market, see what your group thinks, climb the table and play between matches.',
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
    'Eredivisie',
    'Primeira Liga',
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
    body: 'Result, goals, scorers, corners, cards. Five picks a match. Nobody stakes a thing.',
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
      body: 'Right picks score, and bolder ones score more. The table updates at the final whistle, and the chat takes it from there.',
      detail: `+${winPoints(0.5)} pts`,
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
  title: 'For fans of every league and cup',
  body: 'The big five, the Champions League, the Eredivisie and the Primeira Liga, plus the EFL Cup, FA Cup, Copa del Rey, Coppa Italia and the international break. Follow the matches your group cares about.',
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

/** Profile pictures, mixed like a real group's: robots, pixel people, doodles, emoji and club crests. */
export type Avatar =
  { readonly kind: 'crest'; readonly club: string } | { readonly kind: 'cartoon'; readonly src: string };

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

const cartoon = (style: 'fun-emoji' | 'big-smile', name: string): Avatar => ({
  kind: 'cartoon',
  src: `/avatars/cartoons/${style}-${fileSlug(name)}.svg`,
});

const picture = (file: string): Avatar => ({ kind: 'cartoon', src: `/avatars/cartoons/${file}.svg` });

export const VIEWER_AVATAR: Avatar = picture('adventurer-mango');

/** The people in the small sample tables: the same faces wherever they appear. */
export const SAMPLE_PEOPLE = {
  you: VIEWER_AVATAR,
  first: picture('big-ears-comet'),
  second: picture('bottts-turbo'),
  third: picture('croodles-pickle'),
} as const satisfies Readonly<Record<string, Avatar>>;

export type SamplePerson = keyof typeof SAMPLE_PEOPLE;

/** Who each sample player is in a country: the same three names its group chat starts with. */
export const sampleNameFor = (who: SamplePerson, code: CountryCode): string => {
  const [first, second, third] = GROUP_NAMES[code];
  return { you: 'You', first, second, third }[who];
};

type Banter = {
  /** Set where the chat is not in English, so screen readers pronounce it properly. */
  readonly lang?: string;
  readonly lines: readonly [string, string, string, string];
  readonly sticker: string;
};

/** Each country's sample chat in its own voice: an opener, a dare, the viewer's call and the leader's reply. */
const BANTER: Readonly<Record<CountryCode, Banter>> = {
  NG: {
    lines: [
      'Over 2.5 for Liverpool v Man City na free money',
      'Who still dey back Man City? Make I see una hands',
      'Correct score 2–1, screenshot am',
      'Make we see full time',
    ],
    sticker: 'Na so!',
  },
  GH: {
    lines: [
      'Chale, over 2.5 in Liverpool v Man City be sure thing',
      'Who still dey for Man City? Show yourself',
      '2–1. Screenshot am make you keep',
      'Full time we go talk',
    ],
    sticker: 'Ei!',
  },
  KE: {
    lines: [
      'Over 2.5 in Liverpool v Man City, hiyo ni rahisi',
      'Nani bado anaamini Man City? Mikono juu',
      'Correct score 2–1. Screenshot hii',
      'Tuonane full time, wasee',
    ],
    sticker: 'Sawa sawa!',
  },
  ZA: {
    lines: [
      'Eish, over 2.5 in Liverpool v Man City is a sure thing',
      'Who’s still backing Man City? Don’t be shy, bru',
      '2–1. Screenshot it, neh',
      'Sharp sharp, see you at full time',
    ],
    sticker: 'Yoh!',
  },
  GB: {
    lines: [
      'Over 2.5 in Liverpool v Man City. Nailed on',
      'Who’s still backing Man City? Be honest',
      '2–1, mate. Screenshot that',
      'Talk to me at full time',
    ],
    sticker: 'Get in!',
  },
  US: {
    lines: [
      'Over 2.5 in Liverpool v Man City. Total lock',
      'Who’s still riding with Man City? Hands up',
      'Calling it now, 2–1. Screenshot this',
      'See y’all at the final whistle',
    ],
    sticker: 'Let’s go!',
  },
  DE: {
    lang: 'de',
    lines: [
      'Über 2,5 bei Liverpool gegen Man City ist geschenkt',
      'Wer glaubt noch an Man City? Hände hoch',
      '2:1. Macht einen Screenshot',
      'Wir sprechen uns nach Abpfiff',
    ],
    sticker: 'Sag ich doch!',
  },
  ES: {
    lang: 'es',
    lines: [
      'Más de 2,5 en el Liverpool-City, regalado',
      '¿Quién sigue con el City? Que levante la mano',
      '2-1. Haced captura',
      'Hablamos al final del partido',
    ],
    sticker: '¡Toma ya!',
  },
  FR: {
    lang: 'fr',
    lines: [
      'Plus de 2,5 sur Liverpool-City, c’est cadeau',
      'Qui croit encore en City ? Levez la main',
      '2-1. Faites une capture',
      'On en reparle au coup de sifflet final',
    ],
    sticker: 'Trop fort !',
  },
  IT: {
    lang: 'it',
    lines: [
      'Over 2,5 in Liverpool-City, è regalato',
      'Chi crede ancora nel City? Alzate la mano',
      'Finisce 2-1. Fate lo screenshot',
      'Ne riparliamo al fischio finale',
    ],
    sticker: 'Te l’ho detto!',
  },
  INTL: {
    lines: [
      'Over 2.5 in Liverpool v Man City. Easiest call all weekend',
      'Who’s still backing Man City? Hands up',
      'Correct score 2–1. Screenshot this',
      'See you at full time',
    ],
    sticker: 'Called it!',
  },
};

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
  readonly lang: string | undefined;
} => {
  const [leader, second, third, fourth, fifth, sixth] = GROUP_NAMES[code];
  const banter = BANTER[code];
  const [opener, challenge, viewerCall, reply] = banter.lines;
  const [favouriteClub, rivalClub] = CREST_PICTURES[code];
  const leaderAvatar = picture('pixel-art-ninja');
  return {
    table: [
      { name: leader, right: 31, points: 52, avatar: leaderAvatar },
      { name: 'You', right: 29, points: 47, avatar: VIEWER_AVATAR },
      { name: second, right: 27, points: 44, avatar: { kind: 'crest', club: favouriteClub } },
      { name: third, right: 24, points: 39, avatar: cartoon('fun-emoji', third) },
      { name: fourth, right: 22, points: 35, avatar: picture('croodles-pickle') },
    ],
    chat: [
      { from: fifth, time: '08:40', text: opener, avatar: cartoon('big-smile', fifth) },
      { from: sixth, time: '09:05', text: challenge, avatar: { kind: 'crest', club: rivalClub } },
      { from: 'You', time: '09:31', text: viewerCall, avatar: VIEWER_AVATAR },
      { from: leader, time: '09:33', text: reply, avatar: leaderAvatar },
    ],
    sticker: banter.sticker,
    lang: banter.lang,
  };
};

export const SEASON_SECTION = {
  title: 'Call the whole season',
  body: 'Before a ball is kicked: who wins the league, the Golden Boot, assists and Golden Glove, the Ballon d’Or, the top four and the drop. Settled in May.',
  leagues: [
    {
      league: 'Premier League',
      winner: { name: 'Arsenal', colour: '#ef0107', share: 38 },
      goldenBoot: { name: 'Erling Haaland', club: 'Man City' },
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
      goldenBoot: { name: 'Kylian Mbappé', club: 'Real Madrid' },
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
      goldenBoot: { name: 'Lautaro Martínez', club: 'Inter' },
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
    goldenBoot: { name: string; club: string };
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
        'Mini games, daily quiz and missions',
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
        "No. There are no betting odds and nothing to stake. You can't put coins or money on a pick, and you can't win either from a match. You play for points and the right to talk.",
    },
    {
      question: 'Is there anything to do between matches?',
      answer:
        'Yes. Six mini games, a daily football quiz, and daily and weekly missions. Each game has its own leaderboard for your group.',
    },
    {
      question: 'What are coins for?',
      answer:
        'Fun extras: stickers, name looks, clothes for your player, badges, chat packs and group perks. Coins only go one way. You can earn or buy them, but they never cash out.',
    },
    {
      question: 'What happens when I invite a friend?',
      answer: `They join with your code. When they make their first pick, you get ${COIN_REWARDS.inviteFriend} coins and they get ${INVITE_WELCOME_COINS}.`,
    },
    {
      question: 'Can my group score picks its own way?',
      answer:
        'Yes, with the Custom scoring perk. Make a type of market count double or triple in your group’s table, or switch it off. It comes with Group Pro or can be bought with coins.',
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
        'The Premier League, La Liga, Serie A, Bundesliga, Ligue 1, the Champions League, the Eredivisie and the Primeira Liga.',
    },
    {
      question: 'How are points scored?',
      answer:
        'You get five picks a match. A right one wins the points shown on it, more the less likely it is, and a wrong one costs 10. Make one your Banker to double both. Void picks, like draw no bet on a draw, score nothing either way, and a week never goes below zero.',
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
      { label: 'Games', href: '/missions' },
      { label: 'Daily quiz', href: '/quiz' },
      { label: 'Season', href: '/season' },
      { label: 'Groups', href: '/groups' },
      { label: 'Table', href: '/table' },
    ],
  },
  {
    title: 'Leagues & Cups',
    links: [
      { label: 'Premier League', href: '/today?league=Premier%20League' },
      { label: 'La Liga', href: '/today?league=La%20Liga' },
      { label: 'Serie A', href: '/today?league=Serie%20A' },
      { label: 'Bundesliga', href: '/today?league=Bundesliga' },
      { label: 'EFL Cup', href: '/today?league=EFL%20Cup' },
      { label: 'Copa del Rey', href: '/today?league=Copa%20del%20Rey' },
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
  body: 'Matches, missions, your daily check-in, your group table and your run. Tap any card in the app to go deeper.',
  groupName: 'Matchday Crew',
} as const;

export const DIVISIONS_SECTION = {
  title: 'Start in the Sunday League. Climb to the Top Flight.',
  body: 'Each week you play in a division of up to 20. Finish in the top three to move up, or drop a level if the bottom three catch you.',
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
    { who: 'second', sticker: 'GOAL!' },
    { who: 'first', sticker: 'Who send you?' },
    { who: 'third', sticker: 'Park the bus' },
    { who: 'first', sticker: 'Cooked' },
  ],
} as const;

export const GAMES_SECTION = {
  title: 'No match on? Play one',
  body: 'Sixteen quick football games, two daily puzzles and missions that pay coins. Each game has a leaderboard for your group.',
  cta: 'Play a game',
  shots: [
    { id: 'penalties', title: 'Penalty shootout', note: 'Five kicks against the keeper.' },
    { id: 'free-kick', title: 'Free kick', note: 'Curl it past the wall.' },
    { id: 'keepy-ups', title: 'Keepy-ups', note: 'Don’t let it drop.' },
  ],
  more: [
    'Mystery player',
    'Football word',
    'Higher or lower',
    'Career path',
    'Crest match',
    'Whistle',
    'Offside',
    'VAR',
    'Scrambled',
    'Goalkeeper',
    'Dribble run',
    'Crossbar challenge',
    'Daily quiz',
  ],
  reward: `Hit a game’s target for ${GAME_REWARD_COINS} coins, once a day.`,
} as const;

export const PERKS_SECTION = {
  title: 'Your group, your rules',
  body: 'Make a private group feel like yours. Group perks come with Group Pro, or buy them with coins.',
  scoring: {
    title: 'Custom scoring',
    body: 'Decide how much each type of call counts.',
    rows: [
      { market: 'Result', times: 2 },
      { market: 'Score', times: 3 },
      { market: 'Goalscorer', times: 2 },
      { market: 'Corners', times: 0 },
    ],
  },
  crest: { title: 'Your own crest', body: 'A shape, a colour and up to three letters.' },
  league: {
    title: 'Season league',
    body: 'A second table that runs all season, not just the week.',
    rows: [
      { who: 'you', points: 412 },
      { who: 'first', points: 398 },
      { who: 'second', points: 371 },
    ],
  },
} as const;

export const SHARE_SECTION = {
  title: 'Bring your people',
  body: 'Share a result, send an invite code and settle the week together.',
  card: { badge: 'Matchweek 14', headline: 'I got 7 of 9 right', sub: 'Matchday Crew' },
  rewards: [
    { coins: FIRST_PICK_COINS, label: 'for your first pick' },
    { coins: COIN_REWARDS.inviteFriend, label: 'when a friend you invite makes theirs' },
    { coins: INVITE_WELCOME_COINS, label: 'for the friend who joined' },
  ],
  recap: {
    title: 'The week, wrapped up',
    body: 'Your group’s best callers over the last seven days.',
    rows: [
      { who: 'first', right: 14, points: 22 },
      { who: 'you', right: 12, points: 19 },
      { who: 'second', right: 9, points: 13 },
    ],
  },
} as const;

export const PLAYER_SECTION = {
  title: 'Play as you',
  body: 'Dress your player: your club’s colours, hair, boots and extras. Or use your own photo. Collect badges as you go.',
  cta: 'Dress your player',
} as const;
