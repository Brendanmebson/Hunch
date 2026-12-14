import { useId, type ReactNode } from 'react';
import type { LookSlot } from '@hunch/types';
import { cn } from '@/lib/cn';
import { pentagon, star } from './svg-geometry';

/**
 * Hand-drawn pictures for everything in the shop: sticker packs, group perks,
 * helpers, gifts, coin packs and badges. Same palette as the rest of Hunch
 * (pitch greens, chalk, the referee's yellow). All decorative: each sits next
 * to its name.
 */

type ArtProps = { readonly className?: string | undefined };

const Art = ({ className, children }: ArtProps & { readonly children: ReactNode }) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" className={cn('size-12 shrink-0', className)}>
    {children}
  </svg>
);

const SHIELD = 'M24 4 40 10v13c0 11-7 18.5-16 22.5C15 41.5 8 34 8 23V10Z';
const SHIELD_LEFT = 'M24 4 8 10v13c0 11 7 18.5 16 22.5Z';

// Sticker packs ------------------------------------------------------------------

/** Pidgin banter: a green speech bubble with a yellow "!" bubble bursting off it. */
const BanterBubbles = ({ className }: ArtProps) => (
  <Art className={className}>
    <path
      d="M8 11h22a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5H18l-7 6v-6H8a5 5 0 0 1-5-5v-9a5 5 0 0 1 5-5Z"
      className="fill-pitch"
    />
    <path
      d="M9 21c2-2.2 4-2.2 6 0s4 2.2 6 0 4-2.2 6 0"
      fill="none"
      className="stroke-chalk"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path d="m40.5 18.5 4 5-6-1.8Z" className="fill-referee stroke-referee-deep" strokeWidth="1" />
    <circle cx="37" cy="13" r="8" className="fill-referee stroke-referee-deep" strokeWidth="1.2" />
    <path d="M37 8.6v5.4" className="stroke-referee-ink" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="37" cy="17.4" r="1.4" className="fill-referee-ink" />
  </Art>
);

/** Matchday stickers: the referee's whistle, mid-blow. */
const Whistle = ({ className }: ArtProps) => (
  <Art className={className}>
    <path
      d="M38.5 11.5 41 8M42 16.5h3.5M35 9.5l.6-3.8"
      className="stroke-pitch"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="10.5" cy="16" r="3.3" fill="none" className="stroke-ink" strokeWidth="2" />
    <path
      d="M13 18.2c2 1 3.4 2.2 4.5 3.6"
      fill="none"
      className="stroke-ink"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M22 18.5h17a2.5 2.5 0 0 1 2.5 2.5v3.4a2.5 2.5 0 0 1-2.5 2.5H29"
      className="fill-surface stroke-ink"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <circle cx="21" cy="29" r="10" className="fill-surface stroke-ink" strokeWidth="2.2" />
    <path
      d="M14.5 26.5a7 7 0 0 1 4-4.4"
      fill="none"
      className="stroke-ink/25"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle cx="21" cy="29.5" r="3.4" className="fill-referee stroke-referee-deep" strokeWidth="1" />
  </Art>
);

// Group perks --------------------------------------------------------------------

/** Bigger group: the squad, and room for more. */
const Squad = ({ className }: ArtProps) => (
  <Art className={className}>
    <circle cx="13" cy="16" r="4.6" className="fill-pitch/55" />
    <path d="M4.5 32c0-5.2 3.8-8.6 8.5-8.6s8.5 3.4 8.5 8.6Z" className="fill-pitch/55" />
    <circle cx="31" cy="16" r="4.6" className="fill-pitch/55" />
    <path d="M22.5 32c0-5.2 3.8-8.6 8.5-8.6s8.5 3.4 8.5 8.6Z" className="fill-pitch/55" />
    <circle cx="22" cy="19.5" r="5.8" className="fill-pitch stroke-surface" strokeWidth="2" />
    <path
      d="M11 39c0-6.4 4.9-10.8 11-10.8S33 32.6 33 39Z"
      className="fill-pitch stroke-surface"
      strokeWidth="2"
    />
    <circle cx="38.5" cy="34.5" r="7.5" className="fill-referee stroke-referee-deep" strokeWidth="1.4" />
    <path
      d="M38.5 30.8v7.4M34.8 34.5h7.4"
      className="stroke-referee-ink"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </Art>
);

/** Custom group crest: a split shield with a chalk star. */
const SplitCrest = ({ className }: ArtProps) => (
  <Art className={className}>
    <path d={SHIELD} className="fill-referee" />
    <path d={SHIELD_LEFT} className="fill-pitch" />
    <path
      d={star(24, 22, 6.5)}
      className="fill-chalk stroke-pitch-night"
      strokeWidth="1"
      strokeLinejoin="round"
    />
    <path d={SHIELD} fill="none" className="stroke-pitch-night" strokeWidth="2" strokeLinejoin="round" />
  </Art>
);

/** Custom scoring: the stadium scoreboard. */
const Scoreboard = ({ className }: ArtProps) => (
  <Art className={className}>
    <path
      d="M17 33.5 14 41M31 33.5l3 7.5"
      className="stroke-pitch-night"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <rect x="4.5" y="9" width="39" height="25" rx="4" className="fill-pitch-night" />
    <rect x="9.5" y="14" width="12.5" height="15" rx="2" className="fill-pitch" />
    <rect x="26" y="14" width="12.5" height="15" rx="2" className="fill-pitch" />
    <text
      x="15.75"
      y="26"
      textAnchor="middle"
      className="fill-referee font-display"
      fontSize="13"
      fontWeight="700"
    >
      3
    </text>
    <text
      x="32.25"
      y="26"
      textAnchor="middle"
      className="fill-chalk font-display"
      fontSize="13"
      fontWeight="700"
    >
      1
    </text>
    <circle cx="24" cy="18.5" r="1.1" className="fill-chalk/70" />
    <circle cx="24" cy="24.5" r="1.1" className="fill-chalk/70" />
  </Art>
);

/** Season league: a league table with the leader picked out in yellow. */
const LeagueTable = ({ className }: ArtProps) => (
  <Art className={className}>
    <rect
      x="7"
      y="6"
      width="34"
      height="37"
      rx="4"
      className="fill-surface stroke-ink/20"
      strokeWidth="1.5"
    />
    <path d="M11 6h26a4 4 0 0 1 4 4v3.5H7V10a4 4 0 0 1 4-4Z" className="fill-pitch" />
    {[0, 1, 2, 3].map((row) => (
      <g key={row}>
        <rect
          x="11"
          y={17.5 + row * 6.5}
          width="4.5"
          height="4.5"
          rx="1"
          className={row === 0 ? 'fill-referee' : 'fill-draw/40'}
        />
        <rect
          x="18.5"
          y={18.6 + row * 6.5}
          width={18 - row * 2.5}
          height="2.4"
          rx="1.2"
          className={row === 0 ? 'fill-ink/75' : 'fill-ink/25'}
        />
      </g>
    ))}
  </Art>
);

// Helpers ------------------------------------------------------------------------

/** Streak shield: the streak's ball, guarded. */
const StreakShield = ({ className }: ArtProps) => (
  <Art className={className}>
    <path d={SHIELD} className="fill-pitch stroke-pitch-night" strokeWidth="2" strokeLinejoin="round" />
    <path
      d="M24 8.6 36 13.2v9.8"
      fill="none"
      className="stroke-white/20"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle cx="24" cy="23" r="8" className="fill-surface stroke-pitch-night" strokeWidth="1.5" />
    <path d={pentagon(24, 23, 3.2)} className="fill-ink" />
    <path
      d="M24 19.8v-4.6M27.04 22.01l4.38-1.42M25.88 25.59l2.7 3.72M22.12 25.59l-2.7 3.72M20.96 22.01l-4.38-1.42"
      className="stroke-ink"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </Art>
);

/** Stats pack: the numbers, chalked onto a tactics board. */
const TacticsBoard = ({ className }: ArtProps) => (
  <Art className={className}>
    <rect x="4.5" y="8" width="39" height="31" rx="3.5" className="fill-pitch" />
    <path d="M24 8v31" className="stroke-chalk/35" strokeWidth="1.4" />
    <circle cx="24" cy="23.5" r="5.5" fill="none" className="stroke-chalk/35" strokeWidth="1.4" />
    <rect
      x="10"
      y="26"
      width="5.5"
      height="9"
      rx="1"
      className="fill-referee stroke-referee-deep"
      strokeWidth="1"
    />
    <rect
      x="18"
      y="20"
      width="5.5"
      height="15"
      rx="1"
      className="fill-referee stroke-referee-deep"
      strokeWidth="1"
    />
    <rect
      x="26"
      y="15"
      width="5.5"
      height="20"
      rx="1"
      className="fill-referee stroke-referee-deep"
      strokeWidth="1"
    />
    <path
      d="m34 20 4-6.5m0 0-4 .6m4-.6.7 4"
      fill="none"
      className="stroke-chalk"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Art>
);

// Gifts --------------------------------------------------------------------------

/** "You called it" trophy. */
const Trophy = ({ className }: ArtProps) => (
  <Art className={className}>
    <path
      d="M15 11.5h-3.5a3.6 3.6 0 0 0 0 7.2H16M33 11.5h3.5a3.6 3.6 0 0 1 0 7.2H32"
      fill="none"
      className="stroke-referee-deep"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M15 8h18v7c0 6.6-4 11-9 11s-9-4.4-9-11Z"
      className="fill-referee stroke-referee-deep"
      strokeWidth="1.6"
    />
    <path
      d="M19 11v4c0 2.6 1 4.6 2.6 5.8"
      fill="none"
      className="stroke-white/60"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <rect x="22" y="25.5" width="4" height="6" className="fill-referee-deep" />
    <rect
      x="16.5"
      y="31"
      width="15"
      height="4.5"
      rx="1.5"
      className="fill-referee stroke-referee-deep"
      strokeWidth="1.4"
    />
    <rect x="13" y="35.5" width="22" height="6" rx="1.6" className="fill-pitch-night" />
    <rect x="19" y="37.6" width="10" height="1.8" rx=".9" className="fill-referee/70" />
  </Art>
);

/** Golden boot, studs and all. */
const GoldenBoot = ({ className }: ArtProps) => (
  <Art className={className}>
    <path
      d="M7 13c0-1.9 1.4-3 3.3-3h7.4c1.6 0 2.6 1 2.6 2.6v4.6c0 1.5 1.1 2.5 2.7 2.8l11.3 2.4c4.1.9 6.4 3.4 6.4 6.6V31a1.8 1.8 0 0 1-1.8 1.8H8.8A1.8 1.8 0 0 1 7 31Z"
      className="fill-referee stroke-referee-deep"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M21.5 21.2l2.4-3M25.2 22l2.4-3M28.9 22.8l2.4-3"
      className="stroke-referee-deep"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path d="M10.5 13.5v13" className="stroke-white/55" strokeWidth="1.8" strokeLinecap="round" />
    <rect x="7" y="32.8" width="33.7" height="2.6" rx="1" className="fill-pitch-night" />
    {[10, 16, 29, 35].map((x) => (
      <rect key={x} x={x} y="35" width="3" height="3.4" rx=".8" className="fill-pitch-night" />
    ))}
  </Art>
);

/** Wooden spoon, for the bottom of the table. */
const WoodenSpoon = ({ className }: ArtProps) => (
  <Art className={className}>
    <g transform="rotate(38 24 24)">
      <rect
        x="22.4"
        y="17"
        width="3.2"
        height="27"
        rx="1.6"
        className="fill-referee-deep stroke-referee-ink/40"
        strokeWidth="1"
      />
      <ellipse
        cx="24"
        cy="11"
        rx="6.5"
        ry="8.5"
        className="fill-referee-deep stroke-referee-ink/40"
        strokeWidth="1.2"
      />
      <ellipse cx="24" cy="11.5" rx="4" ry="6" className="fill-referee-ink/15" />
      <path
        d="M23.2 30v8M24.8 22v5"
        className="stroke-referee-ink/25"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </g>
  </Art>
);

/** A wrapped present, for the chat's gift button. Sized for inline use. */
export const GiftBoxIcon = ({ className }: ArtProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('size-4 shrink-0', className)}>
    <rect
      x="4"
      y="10.5"
      width="16"
      height="10"
      rx="1.6"
      className="fill-referee stroke-referee-deep"
      strokeWidth="1.2"
    />
    <rect
      x="3"
      y="7.5"
      width="18"
      height="4"
      rx="1.2"
      className="fill-referee stroke-referee-deep"
      strokeWidth="1.2"
    />
    <rect x="10.6" y="7.5" width="2.8" height="13" className="fill-pitch" />
    <path
      d="M12 7.5C10 4 6.8 4.2 7.2 6.3c.3 1.5 3.4 1.4 4.8 1.2Zm0 0c2-3.5 5.2-3.3 4.8-1.2-.3 1.5-3.4 1.4-4.8 1.2Z"
      className="fill-pitch stroke-pitch-night"
      strokeWidth=".8"
    />
  </svg>
);

// Coin packs ---------------------------------------------------------------------

/** One coin seen from the side, its top face at `y`. */
const Coin = ({ cx, y }: { readonly cx: number; readonly y: number }) => (
  <g>
    <path d={`M${cx - 7.5} ${y}v3.2a7.5 2.8 0 0 0 15 0V${y}`} className="fill-referee-deep" />
    <ellipse cx={cx} cy={y} rx="7.5" ry="2.8" className="fill-referee stroke-referee-deep" strokeWidth="1" />
  </g>
);

const COIN_STEP = 4;
const COIN_DEPTH = 3.2 + 2.8;

/** Coin piles that grow with the pack: one short pile for the smallest, three tall ones for the biggest. */
const STACKS_BY_PACK: Readonly<Record<string, readonly number[]>> = {
  'pack-250': [3],
  'pack-700': [4, 2],
  'pack-1500': [5, 4],
  'pack-4000': [4, 6, 3],
  'pack-7000': [5, 7, 6],
};

export const CoinStackArt = ({ packId, className }: ArtProps & { readonly packId: string }) => {
  const stacks = STACKS_BY_PACK[packId] ?? [2];
  const spacing = 16;
  const firstX = 24 - ((stacks.length - 1) * spacing) / 2;
  // The bottom coin's top face, placed so the tallest pile sits in the middle of the picture.
  const tallest = Math.max(...stacks);
  const base = 24 + ((tallest - 1) * COIN_STEP - COIN_DEPTH) / 2 + 2.8;
  return (
    <Art className={className}>
      <ellipse cx="24" cy={base + 5} rx={8 + stacks.length * 7} ry="2" className="fill-ink/10" />
      {stacks.map((height, stackIndex) =>
        Array.from({ length: height }, (_, coinIndex) => (
          <Coin
            key={`${stackIndex}-${coinIndex}`}
            cx={firstX + stackIndex * spacing}
            y={base - coinIndex * COIN_STEP}
          />
        )),
      )}
    </Art>
  );
};

// Badges -------------------------------------------------------------------------

const MEDAL = { cx: 24, cy: 30.5 } as const;

/*
 * Emblems are drawn around (0, 0) and placed at the medal's centre, and each stays
 * inside radius ~6.5 so nothing reaches the inner ring (r 8.8) of the medal.
 */
const BADGE_EMBLEMS: Readonly<Record<string, ReactNode>> = {
  // First slip: a saved Hunch Slip.
  'first-slip': (
    <g className="stroke-referee-ink" fill="none" strokeWidth="1.5" strokeLinecap="round">
      <rect x="-3.5" y="-4.5" width="7" height="9" rx="1.2" />
      <path d="M-2 -1.5h4M-2 1.5h3" />
    </g>
  ),
  // Regular: a ball, for a run of matchdays.
  regular: (
    <g>
      <circle r="4.6" fill="none" className="stroke-referee-ink" strokeWidth="1.4" />
      <path d={pentagon(0, 0, 2.2)} className="fill-referee-ink" />
    </g>
  ),
  // On a run: chevrons climbing.
  'on-a-run': (
    <path
      d="M-4 -0.5 0 -4.5 4 -0.5M-4 4.5 0 0.5 4 4.5"
      fill="none"
      className="stroke-referee-ink"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  // Collector: a star.
  collector: <path d={star(0, 0, 5)} className="fill-referee-ink" />,
  // Season ticket: a matchday ticket with a notch either side.
  'season-ticket': (
    <g>
      <path
        d="M-5 0.8a1.6 1.6 0 0 0 0-3.2v-1.6h10v1.6a1.6 1.6 0 0 0 0 3.2v3.2h-10Z"
        className="fill-referee-ink"
      />
      <path d="M0 -3v6.4" className="stroke-referee" strokeWidth="1" strokeDasharray="1.3 1.3" />
    </g>
  ),
  // Streak master: a crown.
  'streak-master': (
    <path d="M-4.5 3.5h9l1-7-3.5 3L0-4l-2 3.5-3.5-3Z" className="fill-referee-ink" strokeLinejoin="round" />
  ),
  // Wardrobe: a shirt.
  wardrobe: (
    <path
      d="M-3.4 -1.7 0 -3.8 3.4 -1.7 5.1 0 3.4 1.9 2.4 1.2V4.3h-4.8V1.2L-3.4 1.9-5.1 0Z"
      className="fill-referee-ink"
      strokeLinejoin="round"
    />
  ),
  // Hot hand: a flame.
  'hot-hand': (
    <path
      d="M0-4.5C2.4-2 3.4-0.2 3 1.8 2.7 3.4 1.5 4.4 0 4.4-1.7 4.4-3 3.1-3 1.5-3-0.1-2.1-1.1-1.6-2.4-0.9-1-0.2-1.4 0-4.5Z"
      className="fill-referee-ink"
      strokeLinejoin="round"
    />
  ),
  // Unbeaten: a shield.
  unbeaten: (
    <path d="M-4.2-4.2H4.2V0.4C4.2 3.2 2.2 4.6 0 5.4-2.2 4.6-4.2 3.2-4.2 0.4Z" className="fill-referee-ink" />
  ),
  // Streak legend: a calendar with binder rings.
  'streak-legend': (
    <g>
      <rect x="-4.2" y="-3.6" width="8.4" height="8.2" rx="1.2" className="fill-referee-ink" />
      <path d="M-4.2-0.8H4.2" className="stroke-referee" strokeWidth="1" />
      <path
        d="M-2-4.8v2.4M2-4.8v2.4"
        className="stroke-referee-ink"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </g>
  ),
  // Halfway there: a half-filled circle.
  halfway: (
    <g>
      <circle r="4.4" fill="none" className="stroke-referee-ink" strokeWidth="1.4" />
      <path d="M0-4.4A4.4 4.4 0 0 1 0 4.4Z" className="fill-referee-ink" />
    </g>
  ),
  // Pass champion: a trophy.
  'pass-champion': (
    <g>
      <path d="M-3.2-4H3.2V-0.6A3.2 3.2 0 0 1-3.2-0.6Z" className="fill-referee-ink" />
      <path
        d="M-3.2-3H-4.6c0 2 0.8 2.9 2.2 3M3.2-3H4.6c0 2-0.8 2.9-2.2 3"
        fill="none"
        className="stroke-referee-ink"
        strokeWidth="1.2"
      />
      <path d="M-1 2.4H1V3.8H-1Z" className="fill-referee-ink" />
      <rect x="-2.6" y="3.8" width="5.2" height="1.4" rx="0.5" className="fill-referee-ink" />
    </g>
  ),
  // Pro member: a gem.
  'pro-member': (
    <g>
      <path d="M-2.6-4H2.6L4.6-1.4 0 4.6-4.6-1.4Z" className="fill-referee-ink" strokeLinejoin="round" />
      <path d="M-4.6-1.4H4.6" className="stroke-referee" strokeWidth="1" />
    </g>
  ),
};

/** A medal on a pitch-and-yellow ribbon. Badges not yet earned are greyed out. */
export const BadgeMedal = ({
  badgeId,
  isEarned,
  className,
}: ArtProps & { readonly badgeId: string; readonly isEarned: boolean }) => (
  <Art className={cn(!isEarned && 'opacity-45 grayscale', className)}>
    <path d="M14 3h7.5l5 15H19Z" className="fill-pitch" />
    <path d="M34 3h-7.5l-5 15H29Z" className="fill-referee-deep" />
    <circle cx={MEDAL.cx} cy={MEDAL.cy} r="12" className="fill-referee stroke-referee-deep" strokeWidth="2" />
    <circle
      cx={MEDAL.cx}
      cy={MEDAL.cy}
      r="8.8"
      fill="none"
      className="stroke-referee-deep/60"
      strokeWidth="1"
    />
    <g transform={`translate(${MEDAL.cx} ${MEDAL.cy})`}>
      {BADGE_EMBLEMS[badgeId] ?? BADGE_EMBLEMS.collector}
    </g>
  </Art>
);

/** Wahala: a speech bubble with a shout in it, for the banter that needs a yell. */
const WahalaBubble = ({ className }: ArtProps) => (
  <Art className={className}>
    <path
      d="M6 9h36a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H19l-7 6v-6H6a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3Z"
      className="fill-pitch"
    />
    <rect x="22.2" y="14" width="3.6" height="10" rx="1.8" className="fill-referee" />
    <circle cx="24" cy="29" r="2.2" className="fill-referee" />
  </Art>
);

/** Terrace: a megaphone with sound coming out of it, for the chants. */
const Megaphone = ({ className }: ArtProps) => (
  <Art className={className}>
    <path
      d="M7 19h8l16-9v28l-16-9H7Z"
      className="fill-referee stroke-referee-deep"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M38 17q4 7 0 14M42 13q6 11 0 22"
      fill="none"
      className="stroke-chalk"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </Art>
);

/** Tactics: a pitch with a run drawn across it. */
const TacticsArrows = ({ className }: ArtProps) => (
  <Art className={className}>
    <rect x="4.5" y="8" width="39" height="32" rx="3.5" className="fill-pitch" />
    <path d="M24 8v32" className="stroke-chalk/35" strokeWidth="1.4" />
    <path
      d="M11 34 22 23 33 23"
      fill="none"
      className="stroke-referee"
      strokeWidth="2"
      strokeDasharray="2.5 2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M29.5 19.5 35 23l-5.5 3.5"
      fill="none"
      className="stroke-referee"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="11" cy="34" r="2.6" className="fill-chalk" />
  </Art>
);

/** Double check-in: two coins, the back one showing the "2". */
const DoubleCoin = ({ className }: ArtProps) => (
  <Art className={className}>
    <circle cx="18" cy="27" r="9" className="fill-referee stroke-referee-deep" strokeWidth="1.5" />
    <circle cx="30" cy="20" r="9" className="fill-referee stroke-referee-deep" strokeWidth="1.5" />
    <text
      x="30"
      y="23.5"
      textAnchor="middle"
      fontSize="10"
      fontWeight="800"
      className="fill-ink font-display"
    >
      2
    </text>
  </Art>
);

/** Golden glove: a keeper's glove, raised. */
const GoldenGlove = ({ className }: ArtProps) => (
  <Art className={className}>
    <path
      d="M14 42V26a4 4 0 0 1 2-3.5V15a2.2 2.2 0 0 1 4.4 0v7.5h.8V11a2.2 2.2 0 0 1 4.4 0v11.5h.8V13a2.2 2.2 0 0 1 4.4 0v10h.8V16a2.2 2.2 0 0 1 4.4 0v15c0 7-4 11-10 11h-3c-3 0-5-2-5-5Z"
      className="fill-referee stroke-referee-deep"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </Art>
);

/** Hat-trick ball: three balls in a row, one for each goal. */
const HatTrickBalls = ({ className }: ArtProps) => (
  <Art className={className}>
    {[12, 24, 36].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy="26" r="6.4" className="fill-surface stroke-ink" strokeWidth="1.4" />
        <path d={pentagon(cx, 26, 2.4)} className="fill-ink" />
      </g>
    ))}
  </Art>
);

/** Red card: one card, tilted, for the friend who needs sending off. */
const RedCard = ({ className }: ArtProps) => (
  <Art className={className}>
    <g transform="rotate(-10 24 24)">
      <rect x="14" y="8" width="20" height="30" rx="2.5" fill="#c8102e" />
      <rect
        x="14"
        y="8"
        width="20"
        height="30"
        rx="2.5"
        fill="none"
        className="stroke-referee-deep"
        strokeWidth="1.2"
      />
    </g>
  </Art>
);

/** Derby day: two flags facing off. */
const DerbyFlags = ({ className }: ArtProps) => (
  <Art className={className}>
    <path d="M12 8v32M36 8v32" className="stroke-ink" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M13 10h13l-3 6 3 6H13Z" className="fill-referee stroke-referee-deep" strokeWidth="1.4" />
    <path d="M35 18H22l3 6-3 6h13Z" className="fill-pitch" />
  </Art>
);

/** Big reactions: a face laughing till it cries. */
const LaughingFace = ({ className }: ArtProps) => (
  <Art className={className}>
    <circle cx="24" cy="24" r="17" className="fill-referee stroke-referee-deep" strokeWidth="1.6" />
    <path
      d="M14 20q4-5 8 0M26 20q4-5 8 0"
      fill="none"
      className="stroke-ink"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path d="M15 27h18a9 9 0 0 1-18 0Z" className="fill-ink" />
  </Art>
);

/** Animal FC: a paw print. */
const PawPrint = ({ className }: ArtProps) => (
  <Art className={className}>
    <circle cx="24" cy="24" r="19" className="fill-pitch" />
    <ellipse cx="24" cy="31" rx="9" ry="7" className="fill-chalk" />
    <circle cx="13" cy="22" r="3.6" className="fill-chalk" />
    <circle cx="20" cy="15" r="3.6" className="fill-chalk" />
    <circle cx="29" cy="15" r="3.6" className="fill-chalk" />
    <circle cx="36" cy="22" r="3.6" className="fill-chalk" />
  </Art>
);

/** Gold legends: a crown on black. */
const Crown = ({ className }: ArtProps) => (
  <Art className={className}>
    <circle cx="24" cy="24" r="20" className="fill-ink stroke-referee" strokeWidth="2" />
    <path
      d="M12 31 10 15l8 7 6-11 6 11 8-7-2 16Z"
      className="fill-referee stroke-referee-deep"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </Art>
);

// Lookups ------------------------------------------------------------------------

const ITEM_ART: Readonly<Record<string, (props: ArtProps) => ReactNode>> = {
  'st-pidgin': BanterBubbles,
  'st-match': Whistle,
  'gp-big': Squad,
  'gp-crest': SplitCrest,
  'gp-score': Scoreboard,
  'gp-league': LeagueTable,
  'h-shield': StreakShield,
  'h-stats': TacticsBoard,
  trophy: Trophy,
  boot: GoldenBoot,
  spoon: WoodenSpoon,
  'st-wahala': WahalaBubble,
  'st-terrace': Megaphone,
  'st-tactics': TacticsArrows,
  'st-derby': DerbyFlags,
  'st-reactions': LaughingFace,
  'st-animals': PawPrint,
  'st-legends': Crown,
  'h-double': DoubleCoin,
  glove: GoldenGlove,
  hattrick: HatTrickBalls,
  redcard: RedCard,
};

/** The picture for a shop item or gift id, or nothing if it has none (looks draw their own preview). */
export const ItemArt = ({ id, className }: ArtProps & { readonly id: string }) => {
  const Picture = ITEM_ART[id];
  return Picture ? <Picture {...(className ? { className } : {})} /> : null;
};

// Looks ----------------------------------------------------------------------------

/** A player's head and shoulders, drawn for the look previews. */
const Player = () => (
  <g>
    <circle cx="24" cy="20" r="6.2" className="fill-surface" />
    <path d="M13.5 38.5c0-6 4.6-10 10.5-10s10.5 4 10.5 10Z" className="fill-surface" />
  </g>
);

/** Frame: a ring around the player's picture. Gold has a glint; chalk is a dashed pitch line. */
const FrameLook = ({
  colour,
  chalk,
  className,
}: {
  readonly colour: string;
  readonly chalk: boolean;
  readonly className?: string | undefined;
}) => (
  <Art className={className}>
    <circle cx="24" cy="24" r="22" className="fill-pitch" />
    <circle cx="24" cy="24" r="16.5" className="fill-pitch-deep" />
    <Player />
    <circle
      cx="24"
      cy="24"
      r="19"
      fill="none"
      stroke={colour}
      strokeWidth={chalk ? 2.4 : 3.6}
      strokeDasharray={chalk ? '3.2 3' : undefined}
    />
    {chalk ? null : (
      <path
        d="M9.5 17.5a16 16 0 0 1 7-6.5"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.55"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    )}
  </Art>
);

/** Name: a shirt nameplate with the player's name in their colour. */
const NameLook = ({
  colour,
  className,
}: {
  readonly colour: string;
  readonly className?: string | undefined;
}) => (
  <Art className={className}>
    <rect x="4" y="13" width="40" height="22" rx="4" className="fill-pitch" />
    <path d="M4 30h40" className="stroke-referee" strokeWidth="1.5" />
    <text
      x="24"
      y="27.5"
      textAnchor="middle"
      fill={colour}
      fontSize="12"
      fontWeight="700"
      className="font-display"
    >
      YOU
    </text>
    <path d="M10 40h28" className="stroke-ink/25" strokeWidth="2" strokeLinecap="round" />
  </Art>
);

/** Crest: a shield with striped kit colours, like the retro club crests. */
const CrestLook = ({ className }: { readonly className?: string | undefined }) => {
  const clipId = useId();
  return (
    <Art className={className}>
      <defs>
        <clipPath id={clipId}>
          <path d={SHIELD} />
        </clipPath>
      </defs>
      <path d={SHIELD} className="fill-surface" />
      <g clipPath={`url(#${clipId})`}>
        {[8, 14, 20, 26, 32, 38].map((x, index) => (
          <rect key={x} x={x} y="0" width="6" height="48" fill={index % 2 ? '#e58594' : '#c8102e'} />
        ))}
      </g>
      <path d={SHIELD} fill="none" className="stroke-referee-deep" strokeWidth="2" />
    </Art>
  );
};

/** Slip: a Hunch Slip card, tilted, in the theme colour, with a pencilled pick. */
const SlipLook = ({
  colour,
  className,
}: {
  readonly colour: string;
  readonly className?: string | undefined;
}) => (
  <Art className={className}>
    <g transform="rotate(-6 24 24)">
      <rect x="11" y="7" width="26" height="34" rx="3" fill={colour} />
      <path
        d="M16 15h16M16 20h16M16 25h10"
        className="stroke-chalk/50"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M16 35l3 2.6 6-6"
        fill="none"
        className="stroke-referee"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </Art>
);

/** The preview for a look item, by its slot. */
export const LookArt = ({
  id,
  slot,
  value,
  onDark,
  className,
}: {
  readonly id: string;
  readonly slot: LookSlot;
  readonly value: string;
  readonly onDark?: string | undefined;
  readonly className?: string | undefined;
}) => {
  switch (slot) {
    case 'frame':
      return <FrameLook colour={value} chalk={id === 'fr-chalk'} className={className} />;
    case 'name':
      return <NameLook colour={onDark ?? value} className={className} />;
    case 'crest':
      return <CrestLook className={className} />;
    case 'theme':
      return <SlipLook colour={value} className={className} />;
    default:
      return null;
  }
};
