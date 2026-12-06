/**
 * The player's character: a body they shape (skin, hair and hair colour), clothes in
 * four slots and any number of accessories. Some pieces are free; the rest cost
 * coins and are owned like any other shop item, so the server checks the price and
 * ownership. Purely cosmetic: nothing here touches picks or points.
 *
 * The server keeps its own copy of the paid pieces (shop items of category 'wear')
 * and of the accessory zones, in supabase/migrations/20261205000000_economy_and_wardrobe.sql.
 */

export const WEAR_SLOTS = ['top', 'bottom', 'boots', 'extra', 'backdrop'] as const;
export type WearSlot = (typeof WEAR_SLOTS)[number];

export const SKIN_TONES = [
  { id: 'sk-1', colour: '#f6d7bf' },
  { id: 'sk-2', colour: '#e8b48e' },
  { id: 'sk-3', colour: '#c98a5e' },
  { id: 'sk-4', colour: '#a0663f' },
  { id: 'sk-5', colour: '#7a4a2c' },
  { id: 'sk-6', colour: '#55321d' },
] as const;

/** A hairstyle. Free ones have no price; paid ones are bought the same way as clothes. */
export type HairStyle = {
  readonly id: string;
  readonly name: string;
  readonly price: number;
};

export const HAIR_STYLES = [
  { id: 'hs-buzz', name: 'Buzz cut', price: 0 },
  { id: 'hs-fade', name: 'High top fade', price: 0 },
  { id: 'hs-afro', name: 'Afro', price: 0 },
  { id: 'hs-locs', name: 'Locs', price: 0 },
  { id: 'hs-braids', name: 'Cornrows', price: 0 },
  { id: 'hs-bun', name: 'Bun', price: 0 },
  { id: 'hs-bald', name: 'Clean shave', price: 0 },
  { id: 'hs-waves', name: 'Waves', price: 200 },
  { id: 'hs-twists', name: 'Twists', price: 260 },
  { id: 'hs-curly', name: 'Curly top', price: 320 },
  { id: 'hs-mohawk', name: 'Mohawk', price: 400 },
] as const satisfies readonly HairStyle[];

export const HAIR_COLOURS = [
  { id: 'hc-black', colour: '#1a1412' },
  { id: 'hc-brown', colour: '#4a2e1f' },
  { id: 'hc-chestnut', colour: '#8a5530' },
  { id: 'hc-blonde', colour: '#e2b96a' },
  { id: 'hc-ginger', colour: '#c4581f' },
  { id: 'hc-bleach', colour: '#f1ead6' },
] as const;

/**
 * Where an accessory sits. Two accessories in the same zone would clash, so only
 * one can be worn there at a time. A hat and glasses are fine together.
 */
export const EXTRA_ZONES = ['head', 'face', 'neck', 'arm', 'wrist'] as const;
export type ExtraZone = (typeof EXTRA_ZONES)[number];

export type WearPiece = {
  readonly id: string;
  readonly slot: WearSlot;
  readonly name: string;
  /** 0 for free pieces; otherwise coins, checked again by the server. */
  readonly price: number;
  /** Accessories only. */
  readonly zone?: ExtraZone;
};

/** Every piece of clothing and accessory. Ids are stable: saved outfits refer to them. */
export const WARDROBE = [
  { id: 'top-club', slot: 'top', name: 'Club home kit', price: 0 },
  { id: 'top-tee', slot: 'top', name: 'Plain tee', price: 0 },
  { id: 'top-bib', slot: 'top', name: 'Training bib', price: 0 },
  { id: 'top-hoops', slot: 'top', name: 'Hooped kit', price: 260 },
  { id: 'top-denim', slot: 'top', name: 'Denim jacket', price: 340 },
  { id: 'top-keeper', slot: 'top', name: 'Keeper jersey', price: 360 },
  { id: 'top-stripes', slot: 'top', name: 'Retro stripes kit', price: 400 },
  { id: 'top-ankara', slot: 'top', name: 'Ankara shirt', price: 500 },
  { id: 'top-puffer', slot: 'top', name: 'Touchline puffer', price: 600 },
  { id: 'top-flame', slot: 'top', name: 'Matchday fire kit', price: 700 },
  { id: 'top-gold', slot: 'top', name: 'Gold kit', price: 800 },
  { id: 'top-diamond', slot: 'top', name: 'Diamond kit', price: 1000 },

  { id: 'bot-club', slot: 'bottom', name: 'Club shorts', price: 0 },
  { id: 'bot-joggers', slot: 'bottom', name: 'Grey joggers', price: 0 },
  { id: 'bot-denim', slot: 'bottom', name: 'Denim shorts', price: 200 },
  { id: 'bot-cargo', slot: 'bottom', name: 'Cargo shorts', price: 240 },
  { id: 'bot-track', slot: 'bottom', name: 'Track pants', price: 300 },
  { id: 'bot-tailored', slot: 'bottom', name: 'Tailored trousers', price: 420 },
  { id: 'bot-gold', slot: 'bottom', name: 'Gold shorts', price: 600 },

  { id: 'boot-black', slot: 'boots', name: 'Classic boots', price: 0 },
  { id: 'boot-white', slot: 'boots', name: 'White trainers', price: 0 },
  { id: 'boot-slides', slot: 'boots', name: 'Slides and socks', price: 180 },
  { id: 'boot-red', slot: 'boots', name: 'Red boots', price: 280 },
  { id: 'boot-neon', slot: 'boots', name: 'Neon boots', price: 320 },
  { id: 'boot-blaze', slot: 'boots', name: 'Blaze boots', price: 380 },
  { id: 'boot-studs', slot: 'boots', name: 'Metal studs', price: 420 },
  { id: 'boot-gold', slot: 'boots', name: 'Golden boots', price: 500 },
  { id: 'boot-diamond', slot: 'boots', name: 'Diamond boots', price: 800 },

  { id: 'ex-headband', slot: 'extra', name: 'Headband', price: 0, zone: 'head' },
  { id: 'ex-cap', slot: 'extra', name: 'Snapback cap', price: 200, zone: 'head' },
  { id: 'ex-bucket', slot: 'extra', name: 'Bucket hat', price: 280, zone: 'head' },
  { id: 'ex-crown', slot: 'extra', name: 'Crown', price: 1000, zone: 'head' },
  { id: 'ex-shades', slot: 'extra', name: 'Shades', price: 240, zone: 'face' },
  { id: 'ex-glasses', slot: 'extra', name: 'Glasses', price: 180, zone: 'face' },
  { id: 'ex-chain', slot: 'extra', name: 'Gold chain', price: 400, zone: 'neck' },
  { id: 'ex-scarf', slot: 'extra', name: 'Club scarf', price: 260, zone: 'neck' },
  { id: 'ex-armband', slot: 'extra', name: 'Captain’s armband', price: 300, zone: 'arm' },
  { id: 'ex-wristband', slot: 'extra', name: 'Sweatband', price: 160, zone: 'wrist' },
  { id: 'ex-watch', slot: 'extra', name: 'Match watch', price: 320, zone: 'wrist' },

  { id: 'bg-pitch', slot: 'backdrop', name: 'Pitch', price: 0 },
  { id: 'bg-plain', slot: 'backdrop', name: 'Plain', price: 0 },
  { id: 'bg-sunset', slot: 'backdrop', name: 'Lagos sunset', price: 300 },
  { id: 'bg-floodlights', slot: 'backdrop', name: 'Under the lights', price: 400 },
  { id: 'bg-stadium', slot: 'backdrop', name: 'Stadium at dusk', price: 450 },
  { id: 'bg-confetti', slot: 'backdrop', name: 'Trophy night', price: 600 },
  { id: 'bg-neon', slot: 'backdrop', name: 'Neon city', price: 800 },
] as const satisfies readonly WearPiece[];

export type WearPieceId = (typeof WARDROBE)[number]['id'];

export const wearPieceById = (id: string): WearPiece | undefined => WARDROBE.find((piece) => piece.id === id);

export const wearPiecesIn = (slot: WearSlot): WearPiece[] => WARDROBE.filter((piece) => piece.slot === slot);

/** Paid pieces, as the shop sells them. */
export const PAID_WEAR: readonly WearPiece[] = WARDROBE.filter((piece) => piece.price > 0);

/** A piece of clothing, accessory or hairstyle, with its price. */
export const pricedPieceById = (
  id: string,
): { readonly id: string; readonly name: string; readonly price: number } | undefined =>
  HAIR_STYLES.find((style) => style.id === id) ?? wearPieceById(id);

/** What the character wears. Accessories are a list, so several can be on at once. */
export type Outfit = {
  readonly skin: string;
  readonly hair: string;
  readonly hairColour: string;
  readonly top: string;
  readonly bottom: string;
  readonly boots: string;
  readonly backdrop: string;
  /** Accessories worn together. No two share a zone. */
  readonly extras: readonly string[];
};

/** The keys of an outfit, in the order the server and the saved look use them. */
export const OUTFIT_KEYS = [
  'skin',
  'hair',
  'hairColour',
  'top',
  'bottom',
  'boots',
  'backdrop',
  'extras',
] as const;
export type OutfitKey = (typeof OUTFIT_KEYS)[number];

/** The single-valued keys: everything except the accessory list. */
export type OutfitChoiceKey = Exclude<OutfitKey, 'extras'>;

export const DEFAULT_OUTFIT: Outfit = {
  skin: 'sk-3',
  hair: 'hs-fade',
  hairColour: 'hc-black',
  top: 'top-club',
  bottom: 'bot-club',
  boots: 'boot-black',
  backdrop: 'bg-pitch',
  extras: [],
};

const SINGLE_OPTIONS: Readonly<Record<OutfitChoiceKey, readonly string[]>> = {
  skin: SKIN_TONES.map((tone) => tone.id),
  hair: HAIR_STYLES.map((style) => style.id),
  hairColour: HAIR_COLOURS.map((colour) => colour.id),
  top: wearPiecesIn('top').map((piece) => piece.id),
  bottom: wearPiecesIn('bottom').map((piece) => piece.id),
  boots: wearPiecesIn('boots').map((piece) => piece.id),
  backdrop: wearPiecesIn('backdrop').map((piece) => piece.id),
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** The accessory with this id, if there is one. */
export const extraById = (id: string): WearPiece | undefined =>
  wearPiecesIn('extra').find((piece) => piece.id === id);

/** Keeps each accessory once, and the first one in each zone; anything unknown or clashing is dropped. */
const compatibleExtras = (ids: readonly string[]): string[] => {
  const zones = new Set<ExtraZone>();
  const kept: string[] = [];
  for (const id of ids) {
    const zone = extraById(id)?.zone;
    if (!zone || zones.has(zone) || kept.includes(id)) continue;
    zones.add(zone);
    kept.push(id);
  }
  return kept;
};

/** Reads the accessories from a stored outfit, including the single-slot "extra" saved before there could be several. */
const storedExtras = (raw: Record<string, unknown>): string[] => {
  const list = Array.isArray(raw.extras)
    ? raw.extras.filter((value): value is string => typeof value === 'string')
    : [];
  const legacy = typeof raw.extra === 'string' ? [raw.extra] : [];
  return compatibleExtras([...list, ...legacy]);
};

/** Reads a stored outfit, keeping each known value and falling back to the default for anything else. */
export const parseOutfit = (raw: unknown): Outfit => {
  if (!isRecord(raw)) return DEFAULT_OUTFIT;
  const pick = (key: OutfitChoiceKey): string => {
    const value = raw[key];
    return typeof value === 'string' && SINGLE_OPTIONS[key].includes(value) ? value : DEFAULT_OUTFIT[key];
  };
  return {
    skin: pick('skin'),
    hair: pick('hair'),
    hairColour: pick('hairColour'),
    top: pick('top'),
    bottom: pick('bottom'),
    boots: pick('boots'),
    backdrop: pick('backdrop'),
    extras: storedExtras(raw),
  };
};

/**
 * The accessories worn after the player taps one. Wearing a piece takes off any
 * other piece in its zone; tapping a worn piece takes it off.
 */
export const toggleExtra = (extras: readonly string[], id: string): string[] => {
  if (extras.includes(id)) return extras.filter((worn) => worn !== id);
  const zone = extraById(id)?.zone;
  return [...extras.filter((worn) => extraById(worn)?.zone !== zone), id];
};

/** Two accessories that can't be worn together, or null when none clash. */
export const clashingExtras = (extras: readonly string[]): [string, string] | null => {
  for (const [index, id] of extras.entries()) {
    const zone = extraById(id)?.zone;
    const other = extras.find((worn, otherIndex) => otherIndex !== index && extraById(worn)?.zone === zone);
    if (other) return [id, other];
  }
  return null;
};

/** Every priced or free piece an outfit wears, looked up by id. Unknown ids are left out. */
const wornPieces = (
  outfit: Outfit,
): readonly { readonly id: string; readonly name: string; readonly price: number }[] => {
  const hair = HAIR_STYLES.find((style) => style.id === outfit.hair);
  const worn = [
    hair,
    wearPieceById(outfit.top),
    wearPieceById(outfit.bottom),
    wearPieceById(outfit.boots),
    wearPieceById(outfit.backdrop),
    ...outfit.extras.map(extraById),
  ];
  return worn.filter((piece) => piece !== undefined);
};

/** Paid pieces in an outfit that the player hasn't bought yet, hair and accessories included. */
export const unownedPieces = (outfit: Outfit, ownedItemIds: readonly string[]) =>
  wornPieces(outfit).filter((piece) => piece.price > 0 && !ownedItemIds.includes(piece.id));

export type OutfitProblem = 'unknown_piece' | 'zone_clash' | 'not_owned';

/** Why an outfit can't be saved, or null when it can. */
export const outfitProblem = (outfit: Outfit, ownedItemIds: readonly string[]): OutfitProblem | null => {
  const unknown = (Object.keys(SINGLE_OPTIONS) as OutfitChoiceKey[]).some(
    (key) => !SINGLE_OPTIONS[key].includes(outfit[key]),
  );
  if (unknown || outfit.extras.some((id) => !extraById(id))) return 'unknown_piece';
  if (clashingExtras(outfit.extras)) return 'zone_clash';
  return unownedPieces(outfit, ownedItemIds).length ? 'not_owned' : null;
};

/** Whether two outfits look the same, so "save" only lights up after a change. */
export const sameOutfit = (a: Outfit, b: Outfit): boolean =>
  OUTFIT_KEYS.every((key) =>
    key === 'extras'
      ? a.extras.length === b.extras.length && a.extras.every((id, index) => id === b.extras[index])
      : a[key] === b[key],
  );
