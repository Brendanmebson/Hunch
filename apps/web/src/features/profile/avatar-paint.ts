/** Colour helpers and the line colour shared by the character's parts. */

/** The dark line round the figure. */
export const INK = '#241612';

export const channels = (hex: string): readonly [number, number, number] => {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

const toHex = ([red, green, blue]: readonly [number, number, number]): string =>
  `#${((1 << 24) | (red << 16) | (green << 8) | blue).toString(16).slice(1)}`;

/** Blends one hex colour into another; a share of 0 keeps the first. */
export const mix = (from: string, to: string, share: number): string => {
  const target = channels(to);
  return toHex(
    channels(from).map((channel, index) =>
      Math.round(channel + ((target[index] ?? channel) - channel) * share),
    ) as [number, number, number],
  );
};

/** Darkens (negative) or lightens (positive) a hex colour by a share between -1 and 1. */
export const shade = (hex: string, amount: number): string =>
  amount < 0 ? mix(hex, '#000000', -amount) : mix(hex, '#ffffff', amount);

export const isLight = (hex: string): boolean => {
  const [red, green, blue] = channels(hex);
  return (0.299 * red + 0.587 * green + 0.114 * blue) / 255 > 0.62;
};
