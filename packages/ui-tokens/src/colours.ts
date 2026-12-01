/**
 * Hunch colour. The idea is a matchday programme: pitch-green bands, chalk
 * lines and a referee's yellow card for emphasis. Hunch is light only.
 * Neutrals come from the landing page: a light grey canvas with white cards and
 * near-black pills.
 */
export const brand = {
  pitch: '#0d5c3a',
  pitchDeep: '#0a4a2f',
  pitchNight: '#062e1d',
  chalk: '#f3fbf5',
  referee: '#ffd23f',
  refereeInk: '#1c1600',
  refereeDeep: '#b38f00',
  danger: '#d93d3d',
  win: '#1f9d55',
  draw: '#7b8a81',
} as const;

export type ThemeColours = {
  /** Page background. */
  readonly canvas: string;
  /** Raised surfaces: cards, drawers, inputs. */
  readonly surface: string;
  /** Quiet fills: tracks, tags, chat bubbles. */
  readonly soft: string;
  readonly ink: string;
  readonly mute: string;
  readonly line: string;
  /** Selected picks and primary buttons. */
  readonly pick: string;
  readonly pickInk: string;
  /** Near-black pill buttons and the live strip, from the landing page. */
  readonly contrast: string;
  readonly contrastInk: string;
  readonly danger: string;
  readonly focus: string;
};

export const theme = {
  canvas: '#f2f3f1',
  surface: '#ffffff',
  soft: '#eef4ef',
  ink: '#0b1f15',
  mute: '#4b5e53',
  line: '#dbe5de',
  pick: brand.pitch,
  pickInk: '#ffffff',
  contrast: '#0c0f0d',
  contrastInk: '#ffffff',
  danger: '#c62f2f',
  focus: brand.referee,
} as const satisfies ThemeColours;
