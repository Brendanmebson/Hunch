export type Box = {
  readonly top: number;
  readonly left: number;
  readonly width: number;
  readonly height: number;
};

export type Size = { readonly width: number; readonly height: number };

export type Layout = {
  /** Where the card goes, in viewport pixels. */
  readonly card: { readonly top: number; readonly left: number };
  /** The highlighted area, or null when there's nothing to point at. */
  readonly spotlight: Box | null;
};

const EDGE = 12;
const GAP = 12;
const SPOTLIGHT_PADDING = 6;
/** A tall target is cut short to keep the card off it, but never to less than this. */
const MIN_SPOTLIGHT = 48;

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

/** The smallest box around all of them, or null for none. */
export const unionOf = (boxes: readonly Box[]): Box | null => {
  if (!boxes.length) return null;
  const top = Math.min(...boxes.map((box) => box.top));
  const left = Math.min(...boxes.map((box) => box.left));
  const bottom = Math.max(...boxes.map((box) => box.top + box.height));
  const right = Math.max(...boxes.map((box) => box.left + box.width));
  return { top, left, width: right - left, height: bottom - top };
};

/**
 * Puts the card under the target, else over it, else along the bottom of the screen with
 * the highlight stopping short of it. With no target the card is centred.
 */
export const layoutFor = (target: Box | null, card: Size, viewport: Size): Layout => {
  const maxLeft = viewport.width - card.width - EDGE;
  const maxTop = viewport.height - card.height - EDGE;
  if (!target) {
    return {
      card: {
        top: clamp((viewport.height - card.height) / 2, EDGE, maxTop),
        left: clamp((viewport.width - card.width) / 2, EDGE, maxLeft),
      },
      spotlight: null,
    };
  }
  const spotlight = {
    top: target.top - SPOTLIGHT_PADDING,
    left: target.left - SPOTLIGHT_PADDING,
    width: target.width + SPOTLIGHT_PADDING * 2,
    height: target.height + SPOTLIGHT_PADDING * 2,
  };
  const left = clamp(target.left + target.width / 2 - card.width / 2, EDGE, maxLeft);
  const below = spotlight.top + spotlight.height + GAP;
  if (below <= maxTop) return { card: { top: below, left }, spotlight };
  const above = spotlight.top - GAP - card.height;
  if (above >= EDGE) return { card: { top: above, left }, spotlight };
  const top = Math.max(EDGE, maxTop);
  const height = clamp(top - GAP - spotlight.top, MIN_SPOTLIGHT, spotlight.height);
  return { card: { top, left }, spotlight: { ...spotlight, height } };
};
