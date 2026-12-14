import type { LookSlot, ShopCategory } from '@hunch/types';

/**
 * Everything coins can buy. Shared by the web shop, the mobile app and the
 * server, which checks prices again before taking coins. The server keeps its own
 * copy of these prices in supabase/migrations/20261214000000_games_and_prices.sql;
 * change both together.
 */
type ShopItemBase = {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly price: number;
};

export type ShopItem =
  | (ShopItemBase & {
      readonly category: 'look';
      readonly slot: LookSlot;
      readonly value: string;
      /** Name colours only: a lighter shade that keeps text readable on dark backgrounds. */
      readonly onDark?: string;
    })
  | (ShopItemBase & { readonly category: 'chat'; readonly stickers: readonly string[] })
  | (ShopItemBase & { readonly category: 'group' })
  | (ShopItemBase & { readonly category: 'help'; readonly consumable: true });

export const SHOP_ITEMS = [
  {
    id: 'fr-gold',
    category: 'look',
    slot: 'frame',
    name: 'Gold frame',
    description: 'A gold ring around your avatar',
    price: 3000,
    value: '#e0b100',
  },
  {
    id: 'fr-chalk',
    category: 'look',
    slot: 'frame',
    name: 'Chalk line frame',
    description: 'A white pitch-line ring',
    price: 1500,
    value: '#f3fbf5',
  },
  {
    id: 'fr-silver',
    category: 'look',
    slot: 'frame',
    name: 'Silver frame',
    description: 'A polished silver ring around your avatar',
    price: 1900,
    value: '#c0c6cf',
  },
  {
    id: 'fr-neon',
    category: 'look',
    slot: 'frame',
    name: 'Neon frame',
    description: 'A glowing green ring, like a floodlit pitch',
    price: 2500,
    value: '#39ff88',
  },
  {
    id: 'nc-yel',
    category: 'look',
    slot: 'name',
    name: 'Floodlight name',
    description: 'Your name in gold in chat and tables',
    price: 1200,
    value: '#806200',
    onDark: '#ffd23f',
  },
  {
    id: 'nc-red',
    category: 'look',
    slot: 'name',
    name: 'Derby red name',
    description: 'Your name in red in chat and tables',
    price: 1200,
    value: '#b8282b',
    onDark: '#ffc2c2',
  },
  {
    id: 'nc-green',
    category: 'look',
    slot: 'name',
    name: 'Pitch green name',
    description: 'Your name in pitch green in chat and tables',
    price: 1400,
    value: '#1f7a4a',
    onDark: '#7ee3a5',
  },
  {
    id: 'nc-blue',
    category: 'look',
    slot: 'name',
    name: 'Sky blue name',
    description: 'Your name in sky blue in chat and tables',
    price: 1400,
    value: '#1d4ed8',
    onDark: '#8ab4ff',
  },
  {
    id: 'cr-retro',
    category: 'look',
    slot: 'crest',
    name: 'Retro crests',
    description: 'Striped club crests everywhere in the app',
    price: 2000,
    value: 'retro',
  },
  {
    id: 'th-night',
    category: 'look',
    slot: 'theme',
    name: 'Night match slip',
    description: 'Midnight blue Hunch Slip',
    price: 1800,
    value: '#0b1a44',
  },
  {
    id: 'th-derby',
    category: 'look',
    slot: 'theme',
    name: 'Derby day slip',
    description: 'Deep red Hunch Slip',
    price: 1800,
    value: '#7a1218',
  },
  {
    id: 'th-pitch',
    category: 'look',
    slot: 'theme',
    name: 'Pitch slip',
    description: 'Deep pitch-green Hunch Slip',
    price: 1600,
    value: '#0f3d24',
  },
  {
    id: 'th-sunset',
    category: 'look',
    slot: 'theme',
    name: 'Sunset slip',
    description: 'Burnt orange Hunch Slip',
    price: 1600,
    value: '#7a2e0b',
  },
  {
    id: 'fr-fire',
    category: 'look',
    slot: 'frame',
    name: 'Fire frame',
    description: 'A blazing orange ring around your avatar',
    price: 5000,
    value: '#ff5a1f',
  },
  {
    id: 'fr-diamond',
    category: 'look',
    slot: 'frame',
    name: 'Diamond frame',
    description: 'An icy blue ring, the rarest on the pitch',
    price: 7000,
    value: '#7dd3fc',
  },
  {
    id: 'nc-purple',
    category: 'look',
    slot: 'name',
    name: 'Royal purple name',
    description: 'Your name in royal purple in chat and tables',
    price: 3000,
    value: '#6d28d9',
    onDark: '#d8b4fe',
  },
  {
    id: 'th-gold',
    category: 'look',
    slot: 'theme',
    name: 'Black and gold slip',
    description: 'A champion’s Hunch Slip',
    price: 5000,
    value: '#3d2e00',
  },
  {
    id: 'st-pidgin',
    category: 'chat',
    name: 'Pidgin banter stickers',
    description: '12 stickers: Na so! · E don cast · Omo! · We move and more',
    price: 1500,
    stickers: [
      'Na so!',
      'E don cast',
      'Omo!',
      'We move',
      'Free money',
      'Who send you?',
      'Abeg!',
      'No shaking',
      'E pain am',
      'Oya now',
      'I no gree',
      'God when',
    ],
  },
  {
    id: 'st-match',
    category: 'chat',
    name: 'Matchday stickers',
    description: '12 stickers: GOAL! · VAR check · Fraud! · Cooked and more',
    price: 1500,
    stickers: [
      'GOAL!',
      'VAR check',
      'Fraud!',
      'Cooked',
      'Park the bus',
      'Ref, abeg',
      'Offside!',
      'Penalty!',
      'Full time',
      'Extra time',
      'Own goal',
      'Top bins',
    ],
  },
  {
    id: 'st-wahala',
    category: 'chat',
    name: 'Wahala stickers',
    description: '12 stickers: Wahala! · Ehen! · Wetin dey happen · E no go better and more',
    price: 1750,
    stickers: [
      'Wahala!',
      'Ehen!',
      'Wetin dey happen',
      'E no go better',
      'Sharp sharp',
      'Shey you see?',
      'Chai!',
      'E be things',
      'Na wa o',
      'See gobe',
      'I don tire',
      'Free me',
    ],
  },
  {
    id: 'st-terrace',
    category: 'chat',
    name: 'Terrace stickers',
    description: '12 stickers: Ole! · Sing up! · Dey play! · Chant am and more',
    price: 1750,
    stickers: [
      'Ole!',
      'Sing up!',
      'Dey play!',
      'Chant am',
      'Man of the match',
      'Jersey don soak',
      'Champions!',
      'Sub am',
      'Derby day',
      'We dey here',
      'Last minute!',
      'Respect',
    ],
  },
  {
    id: 'st-tactics',
    category: 'chat',
    name: 'Tactics stickers',
    description: '12 stickers: Hot take · Overrated · Send him off · Brain fart and more',
    price: 1750,
    stickers: [
      'Hot take',
      'Overrated',
      'Send him off',
      'Brain fart',
      'Clean sheet',
      'Pure luck',
      'Masterclass',
      'False nine',
      'Tiki-taka',
      'Sack the coach',
      'No defence',
      'Bottled it',
    ],
  },
  {
    id: 'st-derby',
    category: 'chat',
    name: 'Derby day stickers',
    description: '8 stickers: War ready · Our city · Bragging rights · Red mist and more',
    price: 2200,
    stickers: [
      'War ready',
      'Our city',
      'Bragging rights',
      'Red mist',
      'Who owns town?',
      'Silence!',
      'Cry more',
      'Same time next year',
    ],
  },
  {
    id: 'st-reactions',
    category: 'chat',
    name: 'Big reactions stickers',
    description: '8 stickers: LOL · No way! · Crying · Side eye and more',
    price: 2500,
    stickers: ['LOL', 'No way!', 'Crying', 'Side eye', 'Mind blown', 'Sleeping', 'Nervous', 'Love it'],
  },
  {
    id: 'st-animals',
    category: 'chat',
    name: 'Animal FC stickers',
    description: '8 stickers: The goat · Sheep pick · Lion heart · Chicken out and more',
    price: 3500,
    stickers: [
      'The goat',
      'Sheep pick',
      'Lion heart',
      'Chicken out',
      'Donkey!',
      'Wise owl',
      'Top dog',
      'Snake move',
    ],
  },
  {
    id: 'st-legends',
    category: 'chat',
    name: 'Gold legends stickers',
    description: '8 stickers: Legend status · Golden ball · King of calls · Untouchable and more',
    price: 6000,
    stickers: [
      'Legend status',
      'Golden ball',
      'King of calls',
      'Untouchable',
      'Called it',
      'Icon',
      'Hall of fame',
      'Immortal',
    ],
  },
  {
    id: 'gp-big',
    category: 'group',
    name: 'Bigger group',
    description: 'Room for up to 50 members',
    price: 4000,
  },
  {
    id: 'gp-crest',
    category: 'group',
    name: 'Custom group crest',
    description: 'Your own crest and colour on the group',
    price: 2500,
  },
  {
    id: 'gp-score',
    category: 'group',
    name: 'Custom scoring',
    description: 'Set how much each type of market counts in your group’s table',
    price: 3000,
  },
  {
    id: 'gp-league',
    category: 'group',
    name: 'Season league',
    description: 'A season-long table just for the group',
    price: 5000,
  },
  {
    id: 'h-shield',
    category: 'help',
    name: 'Streak shield',
    description: 'Keeps your check-in streak alive if you miss a day',
    price: 600,
    consumable: true,
  },
  {
    id: 'h-double',
    category: 'help',
    name: 'Double check-in',
    description: 'Doubles the coins from your next daily check-in',
    price: 400,
    consumable: true,
  },
  {
    id: 'h-stats',
    category: 'help',
    name: 'Stats pack',
    description: 'Unlocks deep stats on one match. Use it from the match Stats tab',
    price: 150,
    consumable: true,
  },
] as const satisfies readonly ShopItem[];

export type ShopItemId = (typeof SHOP_ITEMS)[number]['id'];

export const shopItemById = (id: string): ShopItem | undefined => SHOP_ITEMS.find((item) => item.id === id);

export const shopItemsIn = (category: ShopCategory): ShopItem[] =>
  SHOP_ITEMS.filter((item) => item.category === category);

/** Gifts sent from a private group chat. Paid in coins; the friend gets the moment, not the coins. */
export const GIFTS = [
  { id: 'trophy', name: 'You called it trophy', price: 270 },
  { id: 'boot', name: 'Golden boot', price: 420 },
  { id: 'glove', name: 'Golden glove', price: 360 },
  { id: 'hattrick', name: 'Hat-trick ball', price: 600 },
  { id: 'redcard', name: 'Red card', price: 180 },
  { id: 'spoon', name: 'Wooden spoon', price: 150 },
] as const;

export type Gift = (typeof GIFTS)[number];

/** Stickers from the packs a player owns, in pack order. */
export const stickersFrom = (ownedItemIds: readonly string[]): string[] =>
  shopItemsIn('chat').flatMap((item) =>
    item.category === 'chat' && ownedItemIds.includes(item.id) ? item.stickers : [],
  );
