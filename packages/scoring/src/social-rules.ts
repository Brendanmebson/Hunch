import { HAIR_STYLES, WARDROBE } from './avatar';
import { GIFTS, shopItemsIn } from './catalogue';

/**
 * The house rules of Hunch's people side: what a message may contain, how often someone
 * may send, and how many coins can move. Screens use these to explain a refusal; the
 * server has the last word.
 */

/** Web addresses, with or without "http", and email addresses. */
const LINK =
  /(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(?:com|net|org|ng|io|co|me|ly|gg|xyz|app|link|info|biz|tv|uk|online|site|shop|club|top)\b/i;

export const containsLink = (text: string): boolean => LINK.test(text);

export const MESSAGES_PER_MINUTE = 8;
export const FOLLOWS_PER_DAY = 40;

export const MIN_COIN_SEND = 10;
export const DAILY_COIN_SEND_LIMIT = 500;
export const MAX_COIN_REQUEST = 200;
export const COIN_REQUESTS_PER_DAY = 3;

/** Short spells of Pro, bought with coins for someone else. */
export const PRO_PRESENTS = [
  { id: 'pro-3', name: '3 days of Pro', days: 3, price: 250 },
  { id: 'pro-7', name: '7 days of Pro', days: 7, price: 500 },
] as const;

export type MessageProblem = 'empty' | 'too_long' | 'link' | 'too_fast' | 'repeat';

type MessageCheck = {
  readonly text: string;
  readonly maxLength: number;
  /** The sender's earlier messages in this conversation, oldest first. */
  readonly recent: readonly { readonly text: string | null; readonly sentAt: string }[];
  readonly now: Date;
};

const MINUTE_MS = 60_000;

/** Why a message can't go, or null if it can. */
export const messageProblem = ({ text, maxLength, recent, now }: MessageCheck): MessageProblem | null => {
  const trimmed = text.trim();
  if (!trimmed) return 'empty';
  if (trimmed.length > maxLength) return 'too_long';
  if (containsLink(trimmed)) return 'link';
  const lastMinute = recent.filter((entry) => now.getTime() - Date.parse(entry.sentAt) < MINUTE_MS);
  if (lastMinute.length >= MESSAGES_PER_MINUTE) return 'too_fast';
  if (lastMinute.at(-1)?.text?.toLowerCase() === trimmed.toLowerCase()) return 'repeat';
  return null;
};

export type Present = {
  readonly id: string;
  readonly name: string;
  readonly price: number;
  readonly kind: 'gift' | 'wear' | 'stickers' | 'pro';
};

/** Everything coins can buy for someone else: gifts, clothes, sticker packs and Pro. */
export const PRESENTS: readonly Present[] = [
  ...GIFTS.map((gift) => ({ id: gift.id, name: gift.name, price: gift.price, kind: 'gift' as const })),
  ...[...WARDROBE, ...HAIR_STYLES]
    .filter((piece) => piece.price > 0)
    .map((piece) => ({ id: piece.id, name: piece.name, price: piece.price, kind: 'wear' as const })),
  ...shopItemsIn('chat').map((pack) => ({
    id: pack.id,
    name: pack.name,
    price: pack.price,
    kind: 'stickers' as const,
  })),
  ...PRO_PRESENTS.map((pro) => ({ id: pro.id, name: pro.name, price: pro.price, kind: 'pro' as const })),
];

export const presentById = (id: string): Present | undefined => PRESENTS.find((present) => present.id === id);
