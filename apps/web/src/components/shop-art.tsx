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

/*
 * Each achievement is its own piece of football kit or ground, drawn full size:
 * a boot for "On a run", a trophy for the season pass, a ticket for the season ticket.
 */
const Ball = ({ cx, cy, r }: { readonly cx: number; readonly cy: number; readonly r: number }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} className="fill-chalk stroke-pitch-deep" strokeWidth="1.6" />
    <path d={pentagon(cx, cy, r * 0.42)} className="fill-pitch-deep" />
    <path
      d={`M${cx} ${cy - r * 0.42}V${cy - r}M${cx + r * 0.4} ${cy - r * 0.13}L${cx + r * 0.95} ${cy - r * 0.3}M${cx - r * 0.4} ${cy - r * 0.13}L${cx - r * 0.95} ${cy - r * 0.3}M${cx + r * 0.25} ${cy + r * 0.34}L${cx + r * 0.58} ${cy + r * 0.8}M${cx - r * 0.25} ${cy + r * 0.34}L${cx - r * 0.58} ${cy + r * 0.8}`}
      fill="none"
      className="stroke-pitch-deep"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </g>
);

const BADGE_ART: Readonly<Record<string, ReactNode>> = {
  // First slip: the team sheet on a manager's clipboard.
  'first-slip': (
    <g>
      <rect x="9" y="7" width="30" height="36" rx="3.5" className="fill-pitch-deep" />
      <rect x="12.5" y="12" width="23" height="28" rx="1.5" className="fill-chalk" />
      <rect x="17.5" y="4.5" width="13" height="7" rx="2" className="fill-referee stroke-referee-deep" strokeWidth="1.4" />
      <circle cx="17" cy="19" r="1.7" className="fill-pitch" />
      <circle cx="17" cy="25.5" r="1.7" className="fill-pitch" />
      <circle cx="17" cy="32" r="1.7" className="fill-pitch" />
      <path d="M21.5 19h10M21.5 25.5h10M21.5 32h7" className="stroke-pitch-deep" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  ),
  // Regular: the matchday ball.
  regular: (
    <g>
      <ellipse cx="24" cy="43" rx="12" ry="2.4" className="fill-pitch-deep/30" />
      <Ball cx={24} cy={23} r={17} />
    </g>
  ),
  // On a run: a boot in full stride, with speed lines.
  'on-a-run': (
    <g>
      <path d="M3 15h8M1 22h9M4 29h7" className="stroke-pitch" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M16 8h10l1 14c5 1 11 3.5 15 7 1.4 1.3 1.6 3.4 0 4.6-.6.5-1.4.8-2.2.8H15c-1.7 0-3-1.3-3-3V12c0-2.2 1.8-4 4-4Z"
        className="fill-pitch stroke-pitch-deep"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M14 34.5h28v3.2c0 .9-.7 1.6-1.6 1.6H15.6c-.9 0-1.6-.7-1.6-1.6Z" className="fill-pitch-deep" />
      <path d="M18 39.3v3M25 39.3v3M32 39.3v3M38.5 39.3v3" className="stroke-pitch-deep" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M17 14.5h7M17.5 19h7.5" className="stroke-chalk" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  ),
  // Collector: a pair of keeper's gloves.
  collector: (
    <g>
      <path
        d="M8 26V13a2.4 2.4 0 0 1 4.8 0v7h1.2V9a2.4 2.4 0 0 1 4.8 0v11h1.2V10.5a2.4 2.4 0 0 1 4.8 0V22l4-4.5a2.6 2.6 0 0 1 3.9 3.4L24.5 32.5V40H12v-4Z"
        className="fill-referee stroke-referee-deep"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="11" y="33.5" width="15" height="8" rx="1.8" className="fill-pitch stroke-pitch-deep" strokeWidth="1.4" />
      <path d="M15 37.5h7" className="stroke-chalk" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M37 9l1.4 3.2 3.2 1.4-3.2 1.4L37 18.2l-1.4-3.2-3.2-1.4 3.2-1.4Z" className="fill-referee" />
    </g>
  ),
  // Season ticket: a matchday ticket with a notch either side and a stub.
  'season-ticket': (
    <g transform="rotate(-8 24 24)">
      <path
        d="M4 14a3 3 0 0 1 3-3h34a3 3 0 0 1 3 3v6a4 4 0 0 0 0 8v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-6a4 4 0 0 0 0-8Z"
        className="fill-referee stroke-referee-deep"
        strokeWidth="1.6"
      />
      <path d="M33 13v22" className="stroke-referee-deep" strokeWidth="1.4" strokeDasharray="2 2.4" />
      <path d="M10 18h16M10 24h12M10 30h9" className="stroke-referee-ink" strokeWidth="2.4" strokeLinecap="round" />
      <path d={star(38.5, 24, 3.6)} className="fill-referee-ink" />
    </g>
  ),
  // Streak master: the captain's armband.
  'streak-master': (
    <g>
      <path d="M7 14c5-4 29-4 34 0v22c-5 4-29 4-34 0Z" className="fill-referee stroke-referee-deep" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M7 19.5c5 3 29 3 34 0M7 30.5c5 3 29 3 34 0" fill="none" className="stroke-referee-deep" strokeWidth="1.3" />
      <text x="24" y="31" textAnchor="middle" className="fill-referee-ink" fontSize="15" fontWeight="800" fontFamily="system-ui, sans-serif">C</text>
    </g>
  ),
  // Wardrobe: a match shirt with a number on the back.
  wardrobe: (
    <g>
      <path
        d="M17 5c1.4 2.6 3.7 3.8 7 3.8S29.6 7.6 31 5l13 5.5-4 10-5-1.8V43H13V18.7l-5 1.8-4-10Z"
        className="fill-pitch stroke-pitch-deep"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M17 5c1.4 2.6 3.7 3.8 7 3.8S29.6 7.6 31 5" fill="none" className="stroke-chalk" strokeWidth="2.2" strokeLinecap="round" />
      <text x="24" y="33" textAnchor="middle" className="fill-chalk" fontSize="15" fontWeight="800" fontFamily="system-ui, sans-serif">10</text>
    </g>
  ),
  // Hot hand: a ball on fire.
  'hot-hand': (
    <g>
      <path
        d="M24 2c1 5 6 8 8 13 .9 2 1 4 .6 6-1.6-1.6-3-2-4.2-2.2C29.5 12 26 10 24 2Zm-9 11c-.6 3-3 5.5-3.8 9-.7 3.5.4 6.3 2.4 8.4C13.4 26 17 22 15 13Z"
        className="fill-referee stroke-referee-deep"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M24 9c.6 3.4 3 5 3.6 8-1.2-.8-2.2-.9-3-.7C24.6 14 24 12 24 9Z" className="fill-danger" />
      <Ball cx={24} cy={30} r={13} />
    </g>
  ),
  // Unbeaten: a ball in the back of the net.
  unbeaten: (
    <g>
      <path d="M4 7h40v34H4Z" className="fill-pitch/15" />
      <path
        d="M4 7h40M4 14.5h40M4 22h40M4 29.5h40M4 37h40M10 7v34M18 7v34M26 7v34M34 7v34M42 7v34"
        fill="none"
        className="stroke-pitch-deep/55"
        strokeWidth="1"
      />
      <path d="M4 41V7h40v34" fill="none" className="stroke-chalk" strokeWidth="3.4" strokeLinejoin="round" />
      <path d="M4 41V7h40v34" fill="none" className="stroke-pitch-deep" strokeWidth="1.2" strokeLinejoin="round" />
      <Ball cx={25} cy={27} r={9} />
    </g>
  ),
  // Streak legend: stadium floodlights, lit.
  'streak-legend': (
    <g>
      <path d="M22.5 22h3v22h-3Z" className="fill-pitch-deep" />
      <path d="M17 44h14" className="stroke-pitch-deep" strokeWidth="3" strokeLinecap="round" />
      <path d="M14 4h20a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" className="fill-pitch-deep" />
      <circle cx="18.5" cy="9.5" r="2.6" className="fill-referee" />
      <circle cx="29.5" cy="9.5" r="2.6" className="fill-referee" />
      <circle cx="18.5" cy="16.5" r="2.6" className="fill-referee" />
      <circle cx="29.5" cy="16.5" r="2.6" className="fill-referee" />
      <path d="M6 5 2 2M42 5l4-3M5 13H1M43 13h4" className="stroke-referee" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  // Halfway there: the halfway line and centre circle, seen from above.
  halfway: (
    <g>
      <rect x="4" y="8" width="40" height="32" rx="3" className="fill-pitch stroke-pitch-deep" strokeWidth="1.6" />
      <path d="M24 8v32" className="stroke-chalk" strokeWidth="2" />
      <circle cx="24" cy="24" r="8" fill="none" className="stroke-chalk" strokeWidth="2" />
      <circle cx="24" cy="24" r="1.8" className="fill-chalk" />
      <path d="M24 24 40 24" className="stroke-referee" strokeWidth="0" />
    </g>
  ),
  // Pass champion: the trophy.
  'pass-champion': (
    <g>
      <path
        d="M14 6h20v12c0 6-4.5 10-10 10s-10-4-10-10Z"
        className="fill-referee stroke-referee-deep"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M14 9H8c0 7 2.5 10.5 7.5 11.5M34 9h6c0 7-2.5 10.5-7.5 11.5"
        fill="none"
        className="stroke-referee-deep"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M21.5 27h5v7h-5Z" className="fill-referee-deep" />
      <path d="M14 34h20l2 7H12Z" className="fill-pitch stroke-pitch-deep" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M19 10v8" className="stroke-chalk/70" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  // Pro member: the golden ball on its plinth.
  'pro-member': (
    <g>
      <circle cx="24" cy="19" r="15" className="fill-referee stroke-referee-deep" strokeWidth="1.8" />
      <path d={pentagon(24, 19, 6.5)} className="fill-referee-deep" />
      <path
        d="M24 12.5V4.5M30.2 17l7.8-2.6M17.8 17l-7.8-2.6M27.8 24.5l4.8 6.4M20.2 24.5l-4.8 6.4"
        fill="none"
        className="stroke-referee-deep"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M13 44h22l-2.5-7h-17Z" className="fill-pitch stroke-pitch-deep" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M19 40.5h10" className="stroke-referee" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),
};

/** The football piece that stands for one achievement. Ones not yet earned are greyed out. */
export const BadgeArt = ({
  badgeId,
  isEarned,
  className,
}: ArtProps & { readonly badgeId: string; readonly isEarned: boolean }) => (
  <Art className={cn(!isEarned && 'opacity-45 grayscale', className)}>
    {BADGE_ART[badgeId] ?? BADGE_ART.regular}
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
