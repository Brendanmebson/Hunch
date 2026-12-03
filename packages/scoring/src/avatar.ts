/**
 * The player's character: a body they shape for free (skin, hair) and clothes in
 * five slots. Some clothes are free; the rest cost coins and are owned like any
 * other shop item, so the server checks the price and ownership. Purely cosmetic:
 * nothing here touches picks or points.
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

export const HAIR_STYLES = [
  { id: 'hs-buzz', name: 'Buzz cut' },
  { id: 'hs-fade', name: 'High top fade' },
  { id: 'hs-afro', name: 'Afro' },
  { id: 'hs-locs', name: 'Locs' },
  { id: 'hs-braids', name: 'Cornrows' },
  { id: 'hs-bun', name: 'Bun' },
  { id: 'hs-bald', name: 'Clean shave' },
] as const;

export const HAIR_COLOURS = [
  { id: 'hc-black', colour: '#1a1412' },
  { id: 'hc-brown', colour: '#4a2e1f' },
  { id: 'hc-chestnut', colour: '#8a5530' },
  { id: 'hc-blonde', colour: '#e2b96a' },
  { id: 'hc-ginger', colour: '#c4581f' },
  { id: 'hc-bleach', colour: '#f1ead6' },
] as const;

export type WearPiece = {
  readonly id: string;
  readonly slot: WearSlot;
  readonly name: string;
  /** 0 for free pieces; otherwise coins, checked again by the server. */
  readonly price: number;
};

/** Every piece of clothing, free first within each slot. Ids are stable: saved outfits refer to them. */
export const WARDROBE = [
  { id: 'top-club', slot: 'top', name: 'Club home kit', price: 0 },
  { id: 'top-tee', slot: 'top', name: 'Plain tee', price: 0 },
  { id: 'top-bib', slot: 'top', name: 'Training bib', price: 0 },
  { id: 'top-stripes', slot: 'top', name: 'Retro stripes kit', price: 200 },
  { id: 'top-keeper', slot: 'top', name: 'Keeper jersey', price: 180 },
  { id: 'top-ankara', slot: 'top', name: 'Ankara shirt', price: 250 },
  { id: 'top-puffer', slot: 'top', name: 'Touchline puffer', price: 300 },
  { id: 'top-gold', slot: 'top', name: 'Gold kit', price: 400 },

  { id: 'bot-club', slot: 'bottom', name: 'Club shorts', price: 0 },
  { id: 'bot-joggers', slot: 'bottom', name: 'Grey joggers', price: 0 },
  { id: 'bot-cargo', slot: 'bottom', name: 'Cargo shorts', price: 120 },
  { id: 'bot-track', slot: 'bottom', name: 'Track pants', price: 150 },

  { id: 'boot-black', slot: 'boots', name: 'Classic boots', price: 0 },
  { id: 'boot-white', slot: 'boots', name: 'White trainers', price: 0 },
  { id: 'boot-slides', slot: 'boots', name: 'Slides and socks', price: 90 },
  { id: 'boot-neon', slot: 'boots', name: 'Neon boots', price: 160 },
  { id: 'boot-gold', slot: 'boots', name: 'Golden boots', price: 250 },

  { id: 'ex-none', slot: 'extra', name: 'Nothing', price: 0 },
  { id: 'ex-headband', slot: 'extra', name: 'Headband', price: 0 },
  { id: 'ex-shades', slot: 'extra', name: 'Shades', price: 120 },
  { id: 'ex-bucket', slot: 'extra', name: 'Bucket hat', price: 140 },
  { id: 'ex-armband', slot: 'extra', name: 'Captain’s armband', price: 150 },
  { id: 'ex-chain', slot: 'extra', name: 'Gold chain', price: 200 },
  { id: 'ex-crown', slot: 'extra', name: 'Crown', price: 500 },

  { id: 'bg-pitch', slot: 'backdrop', name: 'Pitch', price: 0 },
  { id: 'bg-plain', slot: 'backdrop', name: 'Plain', price: 0 },
  { id: 'bg-sunset', slot: 'backdrop', name: 'Lagos sunset', price: 150 },
  { id: 'bg-floodlights', slot: 'backdrop', name: 'Under the lights', price: 200 },
  { id: 'bg-confetti', slot: 'backdrop', name: 'Trophy night', price: 300 },
] as const satisfies readonly WearPiece[];

export type WearPieceId = (typeof WARDROBE)[number]['id'];

export const wearPieceById = (id: string): WearPiece | undefined => WARDROBE.find((piece) => piece.id === id);

export const wearPiecesIn = (slot: WearSlot): WearPiece[] => WARDROBE.filter((piece) => piece.slot === slot);

/** Paid pieces, as the shop sells them. */
export const PAID_WEAR: readonly WearPiece[] = WARDROBE.filter((piece) => piece.price > 0);

export type Outfit = {
  readonly skin: string;
  readonly hair: string;
  readonly hairColour: string;
} & { readonly [Slot in WearSlot]: string };

export const OUTFIT_KEYS = ['skin', 'hair', 'hairColour', ...WEAR_SLOTS] as const;
export type OutfitKey = (typeof OUTFIT_KEYS)[number];

export const DEFAULT_OUTFIT: Outfit = {
  skin: 'sk-3',
  hair: 'hs-fade',
  hairColour: 'hc-black',
  top: 'top-club',
  bottom: 'bot-club',
  boots: 'boot-black',
  extra: 'ex-none',
  backdrop: 'bg-pitch',
};

const OPTIONS: Readonly<Record<OutfitKey, readonly string[]>> = {
  skin: SKIN_TONES.map((tone) => tone.id),
  hair: HAIR_STYLES.map((style) => style.id),
  hairColour: HAIR_COLOURS.map((colour) => colour.id),
  top: wearPiecesIn('top').map((piece) => piece.id),
  bottom: wearPiecesIn('bottom').map((piece) => piece.id),
  boots: wearPiecesIn('boots').map((piece) => piece.id),
  extra: wearPiecesIn('extra').map((piece) => piece.id),
  backdrop: wearPiecesIn('backdrop').map((piece) => piece.id),
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** Reads a stored outfit, keeping each known value and falling back to the default for anything else. */
export const parseOutfit = (raw: unknown): Outfit => {
  if (!isRecord(raw)) return DEFAULT_OUTFIT;
  const pick = (key: OutfitKey): string => {
    const value = raw[key];
    return typeof value === 'string' && OPTIONS[key].includes(value) ? value : DEFAULT_OUTFIT[key];
  };
  return {
    skin: pick('skin'),
    hair: pick('hair'),
    hairColour: pick('hairColour'),
    top: pick('top'),
    bottom: pick('bottom'),
    boots: pick('boots'),
    extra: pick('extra'),
    backdrop: pick('backdrop'),
  };
};

/** Paid pieces in an outfit that the player hasn't bought yet. */
export const unownedPieces = (outfit: Outfit, ownedItemIds: readonly string[]): WearPiece[] =>
  WEAR_SLOTS.flatMap((slot) => {
    const piece = wearPieceById(outfit[slot]);
    return piece && piece.price > 0 && !ownedItemIds.includes(piece.id) ? [piece] : [];
  });

export type OutfitProblem = 'unknown_piece' | 'not_owned';

/** Why an outfit can't be saved, or null when it can. */
export const outfitProblem = (outfit: Outfit, ownedItemIds: readonly string[]): OutfitProblem | null => {
  const unknown = OUTFIT_KEYS.some((key) => !OPTIONS[key].includes(outfit[key]));
  if (unknown) return 'unknown_piece';
  return unownedPieces(outfit, ownedItemIds).length ? 'not_owned' : null;
};
