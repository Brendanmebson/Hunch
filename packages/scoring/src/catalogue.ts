import type { LookSlot, ShopCategory } from '@hunch/types';

/**
 * Everything coins can buy. Shared by the web shop, the mobile app and the
 * server, which checks prices again before taking coins.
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
    price: 300,
    value: '#e0b100',
  },
  {
    id: 'fr-chalk',
    category: 'look',
    slot: 'frame',
    name: 'Chalk line frame',
    description: 'A white pitch-line ring',
    price: 150,
    value: '#f3fbf5',
  },
  {
    id: 'nc-yel',
    category: 'look',
    slot: 'name',
    name: 'Floodlight name',
    description: 'Your name in gold in chat and tables',
    price: 120,
    value: '#806200',
    onDark: '#ffd23f',
  },
  {
    id: 'nc-red',
    category: 'look',
    slot: 'name',
    name: 'Derby red name',
    description: 'Your name in red in chat and tables',
    price: 120,
    value: '#b8282b',
    onDark: '#ffc2c2',
  },
  {
    id: 'cr-retro',
    category: 'look',
    slot: 'crest',
    name: 'Retro crests',
    description: 'Striped club crests everywhere in the app',
    price: 200,
    value: 'retro',
  },
  {
    id: 'th-night',
    category: 'look',
    slot: 'theme',
    name: 'Night match slip',
    description: 'Midnight blue Hunch Slip',
    price: 180,
    value: '#0b1a44',
  },
  {
    id: 'th-derby',
    category: 'look',
    slot: 'theme',
    name: 'Derby day slip',
    description: 'Deep red Hunch Slip',
    price: 180,
    value: '#7a1218',
  },
  {
    id: 'st-pidgin',
    category: 'chat',
    name: 'Pidgin banter stickers',
    description: 'Na so! · E don cast · Omo! · We move · Free money · Who send you?',
    price: 150,
    stickers: ['Na so!', 'E don cast', 'Omo!', 'We move', 'Free money', 'Who send you?'],
  },
  {
    id: 'st-match',
    category: 'chat',
    name: 'Matchday stickers',
    description: 'GOAL! · VAR check · Fraud! · Cooked · Park the bus · Ref, abeg',
    price: 150,
    stickers: ['GOAL!', 'VAR check', 'Fraud!', 'Cooked', 'Park the bus', 'Ref, abeg'],
  },
  {
    id: 'gp-big',
    category: 'group',
    name: 'Bigger group',
    description: 'Room for up to 50 members',
    price: 400,
  },
  {
    id: 'gp-crest',
    category: 'group',
    name: 'Custom group crest',
    description: 'Your own crest and colour on the group',
    price: 250,
  },
  {
    id: 'gp-score',
    category: 'group',
    name: 'Custom scoring',
    description: 'Set the points for each market in the group table',
    price: 300,
  },
  {
    id: 'gp-league',
    category: 'group',
    name: 'Season league',
    description: 'A season-long table just for the group',
    price: 500,
  },
  {
    id: 'h-shield',
    category: 'help',
    name: 'Streak shield',
    description: 'Keeps your check-in streak alive if you miss a day',
    price: 120,
    consumable: true,
  },
  {
    id: 'h-stats',
    category: 'help',
    name: 'Stats pack',
    description: 'Unlocks deep stats on one match. Use it from the match Stats tab',
    price: 40,
    consumable: true,
  },
] as const satisfies readonly ShopItem[];

export type ShopItemId = (typeof SHOP_ITEMS)[number]['id'];

export const shopItemById = (id: string): ShopItem | undefined => SHOP_ITEMS.find((item) => item.id === id);

export const shopItemsIn = (category: ShopCategory): ShopItem[] =>
  SHOP_ITEMS.filter((item) => item.category === category);

/** Gifts sent from a private group chat. Paid in coins; the friend gets the moment, not the coins. */
export const GIFTS = [
  { id: 'trophy', name: 'You called it trophy', price: 50 },
  { id: 'boot', name: 'Golden boot', price: 80 },
  { id: 'spoon', name: 'Wooden spoon', price: 30 },
] as const;

export type Gift = (typeof GIFTS)[number];

/** Stickers from the packs a player owns, in pack order. */
export const stickersFrom = (ownedItemIds: readonly string[]): string[] =>
  shopItemsIn('chat').flatMap((item) =>
    item.category === 'chat' && ownedItemIds.includes(item.id) ? item.stickers : [],
  );
