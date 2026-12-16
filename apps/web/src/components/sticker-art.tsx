import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { StickerBanner } from './sticker-banner';
import { EXTRA_STICKERS } from './sticker-extras';
import { FACES, FaceSticker } from './sticker-faces';

/**
 * Animated illustrations for the chat stickers. Each one is a small SVG loop
 * (movement lives in globals.css under the `stk-*` classes, and only runs when
 * the user has not asked for reduced motion). Stickers without a drawing fall
 * back to their words, so a new sticker still works before it has art.
 */

type StickerArtProps = { readonly className?: string | undefined };

const Frame = ({ className, children }: StickerArtProps & { readonly children: ReactNode }) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" className={cn('size-12 shrink-0 select-none overflow-visible', className)}>
    {children}
  </svg>
);

/** A drawing shrunk to make room for its words underneath. */
const Captioned = ({
  caption,
  className,
  children,
}: StickerArtProps & { readonly caption: string; readonly children: ReactNode }) => (
  <Frame className={className}>
    <circle cx="24" cy="21" r="21" className="fill-chalk stroke-ink/15" strokeWidth="1" />
    <g transform="translate(6 2) scale(0.75)">{children}</g>
    <StickerBanner caption={caption} />
  </Frame>
);

/** Na so! — a tick draws itself in. */
const NaSo = () => (
  <>
    <circle cx="24" cy="24" r="19" className="fill-pitch" />
    <path
      d="M14 25l7 7 13-14"
      pathLength={1}
      fill="none"
      className="stk-draw stroke-chalk"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </>
);

/** E don cast — a glass that tips over and rocks, done for. */
const EDonCast = () => (
  <>
    <g className="stk-tip">
      <path
        d="M14 10h20l-3 26H17Z"
        className="fill-referee stroke-referee-deep"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M16.5 20h15" className="stroke-referee-deep" strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M19 34l-2.5 5M29 34l2.5 5"
        className="stroke-referee-deep"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
    <path d="M7 42h34" className="stroke-ink/30" strokeWidth="2" strokeLinecap="round" />
  </>
);

/** Omo! — a shocked face that wobbles. */
const Omo = () => (
  <>
    <g className="stk-wobble">
      <circle cx="24" cy="24" r="18" className="fill-referee stroke-referee-deep" strokeWidth="2" />
      <circle cx="17.5" cy="20" r="2.4" className="fill-referee-ink" />
      <circle cx="30.5" cy="20" r="2.4" className="fill-referee-ink" />
      <ellipse cx="24" cy="31.5" rx="4.5" ry="5.5" className="fill-referee-ink" />
    </g>
  </>
);

/** We move — a figure runs in from the left with speed lines behind. */
const WeMove = () => (
  <>
    <g className="stk-run">
      <circle cx="26" cy="13" r="4.2" className="fill-pitch" />
      <path
        d="M24 19l-4 9 5 4 -2 8M24 19l7 5 -3 6M20 28l-6 3"
        fill="none"
        className="stroke-pitch"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <path
      d="M4 16h8M3 24h10M6 32h7"
      className="stk-lines stroke-ink/40"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </>
);

/** Free money — coins drop onto a stack. */
const FreeMoney = () => (
  <>
    <ellipse cx="24" cy="38" rx="16" ry="4.5" className="fill-referee-deep" />
    <rect x="8" y="33" width="32" height="5" className="fill-referee-deep" />
    <ellipse
      cx="24"
      cy="31"
      rx="16"
      ry="4.5"
      className="fill-referee stroke-referee-deep"
      strokeWidth="1.2"
    />
    {[16, 24, 32].map((cx, index) => (
      <circle
        key={cx}
        cx={cx}
        cy="12"
        r="5.5"
        className={cn('stk-coin fill-referee stroke-referee-deep', `stk-coin-${index + 1}`)}
        strokeWidth="1.5"
      />
    ))}
  </>
);

/** Who send you? — a question mark that bobs, with a head tilted to match. */
const WhoSendYou = () => (
  <>
    <g className="stk-bob">
      <path
        d="M17 18a7 7 0 1 1 9.5 6.5c-1.6.7-2.5 1.8-2.5 3.5v1.5"
        fill="none"
        className="stroke-pitch"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="24" cy="39" r="2.6" className="fill-pitch" />
    </g>
  </>
);

/** GOAL! — the ball flies into the net, which flashes. */
const Goal = () => (
  <>
    <rect
      x="6"
      y="10"
      width="36"
      height="26"
      rx="1"
      className="fill-pitch stroke-chalk/70"
      strokeWidth="1.6"
    />
    <path
      d="M6 10l4 26M42 10l-4 26M6 18h36M6 26h36M14 10l4 26M22 10l2 26M30 10l-2 26M34 10l-4 26"
      className="stroke-chalk/25"
      strokeWidth="1"
    />
    <circle cx="24" cy="36" r="5" className="stk-ball fill-chalk stroke-ink" strokeWidth="1.2" />
  </>
);

/** VAR check — a TV screen with a scan line running over a replay. */
const VarCheck = () => (
  <>
    <rect x="5" y="8" width="38" height="26" rx="3" className="fill-ink" />
    <rect x="9" y="12" width="30" height="18" rx="1" className="fill-pitch" />
    <g className="stk-scan">
      <rect x="9" y="12" width="30" height="2" className="fill-referee" />
    </g>
    <path d="M18 36h12l-1.5 5h-9Z" className="fill-ink" />
    <path d="M14 42h20" className="stroke-ink" strokeWidth="2.4" strokeLinecap="round" />
  </>
);

/** Fraud! — a magnifying glass sweeps over a banknote. */
const Fraud = () => (
  <>
    <rect x="4" y="22" width="26" height="14" rx="2" className="fill-pitch/55" />
    <circle cx="17" cy="29" r="3.4" className="fill-referee" />
    <g className="stk-sweep">
      <circle cx="24" cy="20" r="9" className="fill-surface/80 stroke-ink" strokeWidth="2.6" />
      <path d="M30.5 26.5l9 9" className="stroke-ink" strokeWidth="4.2" strokeLinecap="round" />
    </g>
  </>
);

/** Cooked — a pan with flames that flicker. */
const Cooked = () => (
  <>
    <path
      d="M24 14c-2.5 3-5 5-5 8.5a5 5 0 0 0 10 0c0-3.5-2.5-5.5-5-8.5Z"
      className="stk-flame fill-referee"
    />
    <path
      d="M24 22c-1 1.6-2.2 2.6-2.2 4.2a2.2 2.2 0 0 0 4.4 0c0-1.6-1.2-2.6-2.2-4.2Z"
      className="stk-flame fill-referee-deep"
    />
    <ellipse cx="24" cy="34" rx="16" ry="4" className="fill-ink" />
    <path d="M40 34h5" className="stroke-ink" strokeWidth="3" strokeLinecap="round" />
  </>
);

/** Park the bus — a bus rolls in from the right, stops, and its wheels settle. */
const ParkTheBus = () => (
  <>
    <g className="stk-park">
      <rect x="6" y="13" width="34" height="22" rx="4" className="fill-pitch" />
      <rect x="11" y="18" width="7" height="6" rx="1" className="fill-chalk" />
      <rect x="20" y="18" width="7" height="6" rx="1" className="fill-chalk" />
      <rect x="29" y="18" width="7" height="6" rx="1" className="fill-chalk" />
      <rect x="36" y="18" width="3" height="10" rx="1" className="fill-referee" />
      <circle cx="14" cy="37" r="4.2" className="fill-ink" />
      <circle cx="32" cy="37" r="4.2" className="fill-ink" />
    </g>
    <path d="M4 42h40" className="stroke-ink/30" strokeWidth="2" strokeLinecap="round" />
  </>
);

/** Ref, abeg — a whistle blows, with puffs of air. */
const RefAbeg = () => (
  <>
    <g className="stk-blow">
      <path
        d="M10 26h18a6 6 0 0 1 6-6h4v12h-4a6 6 0 0 1-6-6H10Z"
        className="fill-referee stroke-referee-deep"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="28" r="2.4" className="fill-referee-deep" />
    </g>
    <circle cx="8" cy="18" r="2.4" className="stk-puff fill-ink/40" />
    <circle cx="4" cy="26" r="2" className="stk-puff stk-puff-2 fill-ink/40" />
    <circle cx="9" cy="34" r="2.2" className="stk-puff stk-puff-3 fill-ink/40" />
  </>
);

const STICKER_ART: Readonly<Record<string, () => ReactNode>> = {
  'Na so!': NaSo,
  'E don cast': EDonCast,
  'Omo!': Omo,
  'We move': WeMove,
  'Free money': FreeMoney,
  'Who send you?': WhoSendYou,
  'GOAL!': Goal,
  'VAR check': VarCheck,
  'Fraud!': Fraud,
  Cooked: Cooked,
  'Park the bus': ParkTheBus,
  'Ref, abeg': RefAbeg,
};

/** Whether a sticker has an illustration. */
export const hasStickerArt = (sticker: string): boolean =>
  [STICKER_ART, FACES, EXTRA_STICKERS].some((set) => Object.hasOwn(set, sticker));

/** The animated picture for a sticker, or nothing if it has none yet. */
export const StickerArt = ({ sticker, className }: StickerArtProps & { readonly sticker: string }) => {
  const Drawing = Object.hasOwn(STICKER_ART, sticker) ? STICKER_ART[sticker] : undefined;
  if (Drawing) {
    return (
      <Captioned caption={sticker.toUpperCase()} className={className}>
        <Drawing />
      </Captioned>
    );
  }
  const face = Object.hasOwn(FACES, sticker) ? FACES[sticker] : undefined;
  if (face) {
    return (
      <Frame className={className}>
        <FaceSticker face={face} />
      </Frame>
    );
  }
  const extra = Object.hasOwn(EXTRA_STICKERS, sticker) ? EXTRA_STICKERS[sticker] : undefined;
  return extra ? <Frame className={className}>{extra}</Frame> : null;
};
