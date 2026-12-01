export const fonts = {
  /** Scoreboard type: headings, scores, prices. The landing uses it at 800 italic. */
  display: '"Barlow Condensed", Inter, system-ui, sans-serif',
  body: 'Inter, system-ui, sans-serif',
} as const;

/** Font sizes in px. `fluid` sizes are [min, preferred vw, max] for clamp(). */
export const fontSize = {
  micro: 12,
  caption: 13,
  small: 14,
  body: 16,
  title: 19,
  heading: 26,
  score: 30,
} as const;

export const fluidFontSize = {
  page: [34, 5, 50],
  /** Landing headline: about 50px on a 1200px screen, as in the design. */
  hero: [30, 4.2, 54],
  section: [30, 4, 44],
} as const satisfies Record<string, readonly [min: number, vw: number, max: number]>;

/** 4px grid. */
export const space = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  xxl: 28,
  pill: 999,
} as const;

/** Minimum touch target, in px. */
export const touchTarget = 44;

export const motion = {
  duration: { quick: 120, base: 200, slow: 320, bar: 500 },
  /** Strong ease-out for things entering; matches iOS sheet feel. */
  easeOut: 'cubic-bezier(0.23, 1, 0.32, 1)',
  easeInOut: 'cubic-bezier(0.77, 0, 0.175, 1)',
} as const;

export const shadow = {
  card: '0 1px 2px rgb(11 31 21 / 0.06), 0 8px 24px rgb(11 31 21 / 0.06)',
  float: '0 10px 24px rgb(10 74 47 / 0.33)',
} as const;

export const layout = { maxWidth: 1180, narrow: 760, drawer: 440 } as const;
