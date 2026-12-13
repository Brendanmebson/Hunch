/**
 * A private group's own crest (the Custom group crest perk): a shape, a colour and up to three letters.
 * The database checks the same shapes, colours and letters in the group perks migration.
 */
export const CREST_SHAPES = ['shield', 'circle', 'hexagon'] as const;
export type CrestShape = (typeof CREST_SHAPES)[number];

/** All dark enough for white letters. */
export const CREST_COLOURS = ['#0d5c3a', '#b8282b', '#1d4ed8', '#6d28d9', '#b45309', '#111827'] as const;
export type CrestColour = (typeof CREST_COLOURS)[number];

export type GroupCrest = {
  readonly shape: CrestShape;
  readonly colour: CrestColour;
  readonly letters: string;
};

export const isCrestLetters = (value: string): boolean => /^[A-Z0-9]{1,3}$/.test(value);

export const isGroupCrest = (value: unknown): value is GroupCrest =>
  typeof value === 'object' &&
  value !== null &&
  'shape' in value &&
  'colour' in value &&
  'letters' in value &&
  CREST_SHAPES.some((shape) => shape === value.shape) &&
  CREST_COLOURS.some((colour) => colour === value.colour) &&
  typeof value.letters === 'string' &&
  isCrestLetters(value.letters);

/** The initials a group starts with: "Estate Ballers" gives "EB". */
export const crestLetters = (name: string): string =>
  name
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((word) => word[0])
    .join('') || 'H';
