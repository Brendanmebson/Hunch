const channel = (value: number): number => {
  const scaled = value / 255;
  return scaled <= 0.03928 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
};

type Rgb = readonly [red: number, green: number, blue: number];

const rgbOf = (hex: string): Rgb => {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

/** Kits brighter than this get dark ink. Matches the prototype's crest rule. */
const LIGHT_KIT_THRESHOLD = 0.6;

const luminance = (hex: string): number => {
  const [red, green, blue] = rgbOf(hex);
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
};

/** WCAG contrast ratio between two #rrggbb colours. */
export const contrastRatio = (foreground: string, background: string): number => {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05);
};

/** Text colour that reads on a team's kit colour (the prototype's crest rule). */
export const inkOn = (hex: string): string => {
  const [red, green, blue] = rgbOf(hex);
  const perceived = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  return perceived > LIGHT_KIT_THRESHOLD ? '#10221a' : '#ffffff';
};
