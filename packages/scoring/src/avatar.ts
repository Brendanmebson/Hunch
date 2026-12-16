/**
 * The player's character: a body they shape (skin, hair and hair colour), clothes in
 * four slots and any number of accessories. Some pieces are free; the rest cost
 * coins and are owned like any other shop item, so the server checks the price and
 * ownership. Purely cosmetic: nothing here touches picks or points.
 *
 * The server keeps its own copy of the paid pieces (shop items of category 'wear')
 * and of the accessory zones, in supabase/migrations/20261205000000_economy_and_wardrobe.sql.
 */

import { CHARACTER_FEATURES, type FeatureKey } from './features';

export const WEAR_SLOTS = ['top', 'bottom', 'boots', 'extra', 'backdrop'] as const;
export type WearSlot = (typeof WEAR_SLOTS)[number];

/** Which character the player is. Every piece of clothing and hair fits both. */
export const BODIES = [
  { id: 'bd-male', name: 'Male' },
  { id: 'bd-female', name: 'Female' },
] as const;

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
  { id: 'hs-bald', name: 'Clean shave', price: 0 },
  { id: 'hs-buzz', name: 'Buzz cut', price: 0 },
  { id: 'hs-lineup', name: 'Line up', price: 0 },
  { id: 'hs-horseshoe', name: 'Horseshoe', price: 700 },
  { id: 'hs-receding', name: 'Receding', price: 1000 },
  { id: 'hs-crop', name: 'Textured crop', price: 0 },
  { id: 'hs-lightning', name: 'Lightning cut', price: 1500 },
  { id: 'hs-tuft', name: 'World Cup tuft', price: 2800 },
  { id: 'hs-fade', name: 'High top fade', price: 0 },
  { id: 'hs-flattop', name: 'Flat top', price: 1100 },
  { id: 'hs-slick', name: 'Slicked back', price: 0 },
  { id: 'hs-quiff', name: 'Quiff', price: 1800 },
  { id: 'hs-pomp', name: 'Pompadour', price: 2400 },
  { id: 'hs-sidepart', name: 'Side part', price: 900 },
  { id: 'hs-sideswept', name: 'Side swept', price: 0 },
  { id: 'hs-parted', name: 'Centre part', price: 800 },
  { id: 'hs-fringe', name: 'Heavy fringe', price: 800 },
  { id: 'hs-bowl', name: 'Bowl cut', price: 900 },
  { id: 'hs-messy', name: 'Messy top', price: 1000 },
  { id: 'hs-spikes', name: 'Spikes', price: 1500 },
  { id: 'hs-liberty', name: 'Liberty spikes', price: 4000 },
  { id: 'hs-mohawk', name: 'Mohawk', price: 2000 },
  { id: 'hs-rainbow', name: 'Rainbow mohawk', price: 4500 },
  { id: 'hs-flame', name: 'Flame hawk', price: 6000 },
  { id: 'hs-goldtips', name: 'Gold tips', price: 5000 },
  { id: 'hs-curly', name: 'Curly top', price: 1600 },
  { id: 'hs-curlyfade', name: 'Curly fade', price: 1200 },
  { id: 'hs-afro', name: 'Afro', price: 0 },
  { id: 'hs-afrofade', name: 'Afro fade', price: 1300 },
  { id: 'hs-bantu', name: 'Bantu knots', price: 1300 },
  { id: 'hs-puffs', name: 'Afro puffs', price: 2400 },
  { id: 'hs-pineapple', name: 'Pineapple', price: 2100 },
  { id: 'hs-candy', name: 'Candy floss', price: 5500 },
  { id: 'hs-waves', name: 'Waves', price: 1000 },
  { id: 'hs-twists', name: 'Twists', price: 1300 },
  { id: 'hs-braids', name: 'Cornrows', price: 0 },
  { id: 'hs-dreadtop', name: 'Dread top', price: 2200 },
  { id: 'hs-locs', name: 'Locs', price: 0 },
  { id: 'hs-boxbraids', name: 'Box braids', price: 2600 },
  { id: 'hs-braidpair', name: 'Twin braids', price: 1600 },
  { id: 'hs-sidebraid', name: 'Side braid', price: 1700 },
  { id: 'hs-topknot', name: 'Top knot', price: 1200 },
  { id: 'hs-bun', name: 'Bun', price: 0 },
  { id: 'hs-undercutbun', name: 'Undercut bun', price: 2000 },
  { id: 'hs-messybun', name: 'Messy bun', price: 1600 },
  { id: 'hs-spacebuns', name: 'Space buns', price: 1900 },
  { id: 'hs-halfup', name: 'Half up', price: 1500 },
  { id: 'hs-ponytail', name: 'Ponytail', price: 1400 },
  { id: 'hs-highpony', name: 'High ponytail', price: 1500 },
  { id: 'hs-lowtail', name: 'Low ponytail', price: 1400 },
  { id: 'hs-pigtails', name: 'Pigtails', price: 0 },
  { id: 'hs-pixie', name: 'Pixie', price: 700 },
  { id: 'hs-bob', name: 'Bob', price: 0 },
  { id: 'hs-lob', name: 'Long bob', price: 900 },
  { id: 'hs-shag', name: 'Shag', price: 1400 },
  { id: 'hs-mullet', name: 'Mullet', price: 1700 },
  { id: 'hs-wolf', name: 'Wolf cut', price: 1800 },
  { id: 'hs-long', name: 'Long and loose', price: 2200 },
  { id: 'hs-bangs', name: 'Long with bangs', price: 0 },
  { id: 'hs-curtain', name: 'Curtain bangs', price: 1000 },
  { id: 'hs-blunt', name: 'Blunt cut', price: 1200 },
  { id: 'hs-hime', name: 'Hime cut', price: 1100 },
  { id: 'hs-longwaves', name: 'Long waves', price: 1900 },
  { id: 'hs-curlylong', name: 'Long curls', price: 2000 },
  { id: 'hs-half', name: 'Half and half', price: 3200 },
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
export const EXTRA_ZONES = ['head', 'face', 'neck', 'arm', 'wrist', 'hand', 'back'] as const;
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
  { id: 'top-hoops', slot: 'top', name: 'Hooped kit', price: 1300 },
  { id: 'top-denim', slot: 'top', name: 'Denim jacket', price: 1700 },
  { id: 'top-keeper', slot: 'top', name: 'Keeper jersey', price: 1800 },
  { id: 'top-stripes', slot: 'top', name: 'Retro stripes kit', price: 2000 },
  { id: 'top-ankara', slot: 'top', name: 'Ankara shirt', price: 2500 },
  { id: 'top-puffer', slot: 'top', name: 'Touchline puffer', price: 3000 },
  { id: 'top-flame', slot: 'top', name: 'Matchday fire kit', price: 3500 },
  { id: 'top-gold', slot: 'top', name: 'Gold kit', price: 4000 },
  { id: 'top-diamond', slot: 'top', name: 'Diamond kit', price: 5000 },
  { id: 'top-track', slot: 'top', name: 'Track jacket', price: 2200 },
  { id: 'top-hoodie', slot: 'top', name: 'Street hoodie', price: 2400 },
  { id: 'top-galaxy', slot: 'top', name: 'Galaxy kit', price: 5500 },
  { id: 'top-tux', slot: 'top', name: 'Ballon d’Or tux', price: 6000 },
  { id: 'top-royal', slot: 'top', name: 'Royal agbada', price: 6500 },
  { id: 'top-legend', slot: 'top', name: 'Legend kit', price: 7000 },

  { id: 'bot-club', slot: 'bottom', name: 'Club shorts', price: 0 },
  { id: 'bot-joggers', slot: 'bottom', name: 'Grey joggers', price: 0 },
  { id: 'bot-denim', slot: 'bottom', name: 'Denim shorts', price: 1000 },
  { id: 'bot-cargo', slot: 'bottom', name: 'Cargo shorts', price: 1200 },
  { id: 'bot-track', slot: 'bottom', name: 'Track pants', price: 1500 },
  { id: 'bot-tailored', slot: 'bottom', name: 'Tailored trousers', price: 2100 },
  { id: 'bot-gold', slot: 'bottom', name: 'Gold shorts', price: 3000 },
  { id: 'bot-camo', slot: 'bottom', name: 'Camo shorts', price: 1800 },
  { id: 'bot-galaxy', slot: 'bottom', name: 'Galaxy joggers', price: 5000 },
  { id: 'bot-royal', slot: 'bottom', name: 'Royal trousers', price: 5500 },

  { id: 'boot-black', slot: 'boots', name: 'Classic boots', price: 0 },
  { id: 'boot-white', slot: 'boots', name: 'White trainers', price: 0 },
  { id: 'boot-slides', slot: 'boots', name: 'Slides and socks', price: 900 },
  { id: 'boot-red', slot: 'boots', name: 'Red boots', price: 1400 },
  { id: 'boot-neon', slot: 'boots', name: 'Neon boots', price: 1600 },
  { id: 'boot-blaze', slot: 'boots', name: 'Blaze boots', price: 1900 },
  { id: 'boot-studs', slot: 'boots', name: 'Metal studs', price: 2100 },
  { id: 'boot-gold', slot: 'boots', name: 'Golden boots', price: 2500 },
  { id: 'boot-diamond', slot: 'boots', name: 'Diamond boots', price: 4000 },
  { id: 'boot-flame', slot: 'boots', name: 'Fire boots', price: 5000 },
  { id: 'boot-galaxy', slot: 'boots', name: 'Galaxy boots', price: 5500 },
  { id: 'boot-wings', slot: 'boots', name: 'Winged boots', price: 7000 },

  { id: 'ex-headband', slot: 'extra', name: 'Headband', price: 0, zone: 'head' },
  { id: 'ex-cap', slot: 'extra', name: 'Snapback cap', price: 1000, zone: 'head' },
  { id: 'ex-bucket', slot: 'extra', name: 'Bucket hat', price: 1400, zone: 'head' },
  { id: 'ex-crown', slot: 'extra', name: 'Crown', price: 5000, zone: 'head' },
  { id: 'ex-shades', slot: 'extra', name: 'Shades', price: 1200, zone: 'face' },
  { id: 'ex-glasses', slot: 'extra', name: 'Glasses', price: 900, zone: 'face' },
  { id: 'ex-chain', slot: 'extra', name: 'Gold chain', price: 2000, zone: 'neck' },
  { id: 'ex-scarf', slot: 'extra', name: 'Club scarf', price: 1300, zone: 'neck' },
  { id: 'ex-armband', slot: 'extra', name: 'Captain’s armband', price: 1500, zone: 'arm' },
  { id: 'ex-wristband', slot: 'extra', name: 'Sweatband', price: 800, zone: 'wrist' },
  { id: 'ex-watch', slot: 'extra', name: 'Match watch', price: 1600, zone: 'wrist' },
  { id: 'ex-beanie', slot: 'extra', name: 'Beanie', price: 1100, zone: 'head' },
  { id: 'ex-headphones', slot: 'extra', name: 'Headphones', price: 2500, zone: 'head' },
  { id: 'ex-halo', slot: 'extra', name: 'Halo', price: 7000, zone: 'head' },
  { id: 'ex-goldshades', slot: 'extra', name: 'Gold shades', price: 5000, zone: 'face' },
  { id: 'ex-medal', slot: 'extra', name: 'Winner’s medal', price: 5500, zone: 'neck' },
  { id: 'ex-goldwatch', slot: 'extra', name: 'Diamond watch', price: 6000, zone: 'wrist' },
  { id: 'ex-trophy', slot: 'extra', name: 'Golden trophy', price: 7000, zone: 'hand' },
  { id: 'ex-cape', slot: 'extra', name: 'Champion’s cape', price: 6000, zone: 'back' },
  { id: 'ex-wings', slot: 'extra', name: 'Golden wings', price: 7000, zone: 'back' },

  { id: 'bg-pitch', slot: 'backdrop', name: 'Pitch', price: 0 },
  { id: 'bg-plain', slot: 'backdrop', name: 'Plain', price: 0 },
  { id: 'bg-sunset', slot: 'backdrop', name: 'Lagos sunset', price: 1500 },
  { id: 'bg-floodlights', slot: 'backdrop', name: 'Under the lights', price: 2000 },
  { id: 'bg-stadium', slot: 'backdrop', name: 'Stadium at dusk', price: 2250 },
  { id: 'bg-confetti', slot: 'backdrop', name: 'Trophy night', price: 3000 },
  { id: 'bg-neon', slot: 'backdrop', name: 'Neon city', price: 4000 },
  { id: 'bg-champions', slot: 'backdrop', name: 'Champions fireworks', price: 5000 },
  { id: 'bg-space', slot: 'backdrop', name: 'Out of this world', price: 6000 },
  { id: 'bg-gold', slot: 'backdrop', name: 'Hall of fame', price: 7000 },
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
  readonly body: string;
  readonly skin: string;
  readonly hair: string;
  readonly hairColour: string;
  readonly face: string;
  readonly eyes: string;
  readonly eyeColour: string;
  readonly brows: string;
  readonly nose: string;
  readonly mouth: string;
  readonly beard: string;
  readonly ears: string;
  readonly earrings: string;
  readonly sleeves: string;
  readonly tuck: string;
  readonly pose: string;
  readonly top: string;
  readonly bottom: string;
  readonly boots: string;
  readonly backdrop: string;
  /** Accessories worn together. No two share a zone. */
  readonly extras: readonly string[];
  /** The player's favourite number, 1 to 99. It shows on the club shorts; null means none yet. */
  readonly kitNumber: number | null;
};

export const KIT_NUMBER_MAX = 99;

/** A whole number from 1 to 99, or null for anything else. */
export const toKitNumber = (value: unknown): number | null =>
  typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= KIT_NUMBER_MAX
    ? value
    : null;

/** The keys of an outfit, in the order the server and the saved look use them. */
export const OUTFIT_KEYS = [
  'body',
  'skin',
  'hair',
  'hairColour',
  'face',
  'eyes',
  'eyeColour',
  'brows',
  'nose',
  'mouth',
  'beard',
  'ears',
  'earrings',
  'sleeves',
  'tuck',
  'pose',
  'top',
  'bottom',
  'boots',
  'backdrop',
  'extras',
] as const;
export type OutfitKey = (typeof OUTFIT_KEYS)[number];

/** The single-valued keys: everything except the accessory list. */
export type OutfitChoiceKey = Exclude<OutfitKey, 'extras'>;

const FEATURE_KEYS = Object.keys(CHARACTER_FEATURES) as FeatureKey[];

const featureDefaults = Object.fromEntries(
  FEATURE_KEYS.map((key) => [key, CHARACTER_FEATURES[key][0].id]),
) as Record<FeatureKey, string>;

const featureOptions = Object.fromEntries(
  FEATURE_KEYS.map((key) => [key, CHARACTER_FEATURES[key].map((option) => option.id)]),
) as Record<FeatureKey, string[]>;

export const DEFAULT_OUTFIT: Outfit = {
  ...featureDefaults,
  body: 'bd-male',
  skin: 'sk-3',
  hair: 'hs-fade',
  hairColour: 'hc-black',
  top: 'top-club',
  bottom: 'bot-club',
  boots: 'boot-black',
  backdrop: 'bg-pitch',
  extras: [],
  kitNumber: null,
};

const SINGLE_OPTIONS: Readonly<Record<OutfitChoiceKey, readonly string[]>> = {
  ...featureOptions,
  body: BODIES.map((body) => body.id),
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
    ...(Object.fromEntries(FEATURE_KEYS.map((key) => [key, pick(key)])) as Record<FeatureKey, string>),
    body: pick('body'),
    skin: pick('skin'),
    hair: pick('hair'),
    hairColour: pick('hairColour'),
    top: pick('top'),
    bottom: pick('bottom'),
    boots: pick('boots'),
    backdrop: pick('backdrop'),
    extras: storedExtras(raw),
    kitNumber: toKitNumber(raw.kitNumber),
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
  if (outfit.kitNumber !== null && toKitNumber(outfit.kitNumber) === null) return 'unknown_piece';
  if (clashingExtras(outfit.extras)) return 'zone_clash';
  return unownedPieces(outfit, ownedItemIds).length ? 'not_owned' : null;
};

/** Whether two outfits look the same, so "save" only lights up after a change. */
export const sameOutfit = (a: Outfit, b: Outfit): boolean =>
  a.kitNumber === b.kitNumber &&
  OUTFIT_KEYS.every((key) =>
    key === 'extras'
      ? a.extras.length === b.extras.length && a.extras.every((id, index) => id === b.extras[index])
      : a[key] === b[key],
  );
