/** An app page people can share. Its public landing page carries the preview and sends visitors into the app. */
export type PublicPage = {
  readonly title: string;
  readonly description: string;
  readonly badge: string;
  /** Where "Open in Hunch" goes. Signed-out visitors are sent to sign in first, then here. */
  readonly appPath: string;
  readonly message: string;
};

/** Only pages worth sending to a friend. Settings, chat and your own profile stay private. */
export const PUBLIC_PAGES = {
  today: {
    title: 'Today’s matches',
    description: 'Every match today. Call them before kick-off.',
    badge: 'Today',
    appPath: '/today',
    message: 'Today’s matches are up on Hunch. Call them with me:',
  },
  live: {
    title: 'Live on Hunch',
    description: 'Live matches and your calls as they land.',
    badge: 'Live',
    appPath: '/live',
    message: 'Watch the calls land live on Hunch:',
  },
  table: {
    title: 'The group table',
    description: 'See who is on top of the table.',
    badge: 'Table',
    appPath: '/table',
    message: 'Think you can top our table on Hunch?',
  },
  season: {
    title: 'The season so far',
    description: 'Points, streaks and rank across the season.',
    badge: 'Season',
    appPath: '/season',
    message: 'Follow the season with me on Hunch:',
  },
  groups: {
    title: 'Groups on Hunch',
    description: 'Start a group and call every match together.',
    badge: 'Groups',
    appPath: '/groups',
    message: 'Start a group with me on Hunch:',
  },
  quiz: {
    title: 'The daily football quiz',
    description: 'One football quiz a day. Beat your friends.',
    badge: 'Daily quiz',
    appPath: '/quiz',
    message: 'Can you beat me on today’s Hunch quiz?',
  },
  missions: {
    title: 'Missions and games',
    description: 'Quick missions and mini games that earn coins.',
    badge: 'Missions',
    appPath: '/missions',
    message: 'Missions and mini games on Hunch:',
  },
  slips: {
    title: 'Hunch Slips',
    description: 'Build a slip of calls and share it with your group.',
    badge: 'Slips',
    appPath: '/slips',
    message: 'Build a slip with me on Hunch:',
  },
  shop: {
    title: 'Coins and Pro',
    description: 'Coins, Pro and Group plans for Hunch.',
    badge: 'Shop',
    appPath: '/shop',
    message: 'Have a look at Hunch Pro:',
  },
  'keepy-ups': {
    title: 'Keepy-ups',
    description: 'How many keepy-ups can you get? Beat your friends.',
    badge: 'Mini game',
    appPath: '/games/keepy-ups',
    message: 'Beat my keepy-ups on Hunch:',
  },
  goalkeeper: {
    title: 'Goalkeeper',
    description: 'Dive and save. How many can you stop?',
    badge: 'Mini game',
    appPath: '/games/saves',
    message: 'How many can you save on Hunch?',
  },
  crossbar: {
    title: 'Crossbar challenge',
    description: 'Hit the crossbar. Beat your friends.',
    badge: 'Mini game',
    appPath: '/games/crossbar',
    message: 'Beat my crossbar score on Hunch:',
  },
  dribble: {
    title: 'Dribble run',
    description: 'Dribble past defenders. How far can you go?',
    badge: 'Mini game',
    appPath: '/games/dribble',
    message: 'Beat my dribble run on Hunch:',
  },
  penalties: {
    title: 'Penalty shootout',
    description: 'Take the spot kick. Beat your friends.',
    badge: 'Mini game',
    appPath: '/games/penalties',
    message: 'Take me on in a penalty shootout on Hunch:',
  },
  'free-kick': {
    title: 'Free kick',
    description: 'Bend it over the wall. Beat your friends.',
    badge: 'Mini game',
    appPath: '/games/free-kick',
    message: 'Beat my free kick on Hunch:',
  },
} as const satisfies Record<string, PublicPage>;

export type PublicPageSlug = keyof typeof PUBLIC_PAGES;

export const isPublicPageSlug = (value: string): value is PublicPageSlug => Object.hasOwn(PUBLIC_PAGES, value);

/** The slug for an app path, so a screen can share its own page. */
export const slugForPath = (path: string): PublicPageSlug | null =>
  (Object.keys(PUBLIC_PAGES) as PublicPageSlug[]).find((slug) => PUBLIC_PAGES[slug].appPath === path) ?? null;
