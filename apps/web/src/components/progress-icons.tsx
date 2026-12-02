'use client';

import type { DivisionTier, DivisionZone } from '@hunch/scoring';
import { useId } from 'react';
import { cn } from '@/lib/cn';
import { along, pentagon } from './svg-geometry';

/**
 * Hunch's own marks for divisions, streaks and called-it picks, drawn in the
 * matchday-programme palette: pitch greens, chalk and the referee's yellow card.
 * All decorative: the text beside each one says what it means.
 */

type IconProps = { readonly className?: string };

/** Shield colours by tier: chalk-grey grassroots up to a gold top flight. */
const SHIELD_STYLES: Readonly<
  Record<DivisionTier, { readonly body: string; readonly trim: string; readonly mark: string }>
> = {
  1: { body: 'fill-draw', trim: 'stroke-ink/25', mark: 'stroke-chalk' },
  2: { body: 'fill-pitch/70', trim: 'stroke-pitch-deep', mark: 'stroke-chalk' },
  3: { body: 'fill-pitch', trim: 'stroke-pitch-night', mark: 'stroke-chalk' },
  4: { body: 'fill-pitch-night', trim: 'stroke-referee', mark: 'stroke-referee' },
  5: { body: 'fill-referee', trim: 'stroke-referee-deep', mark: 'stroke-pitch-night' },
};

const SHIELD = 'M20 2.5 35.5 8.4V22c0 10.6-6.6 18.6-15.5 23.5C11.1 40.6 4.5 32.6 4.5 22V8.4Z';
/** Five chevrons need to sit closer than one or two to clear the top of the shield. */
const chevronGap = (tier: DivisionTier): number => (tier >= 4 ? 4.3 : 5.2);

/** A club-crest shield with one chevron per tier, like the stripes on a sergeant's sleeve. */
export const DivisionBadge = ({ tier, className }: IconProps & { readonly tier: DivisionTier }) => {
  const style = SHIELD_STYLES[tier];
  const gap = chevronGap(tier);
  const top = 24 - ((tier - 1) * gap) / 2 - 2;
  return (
    <svg viewBox="0 0 40 48" aria-hidden="true" className={cn('h-12 w-10 shrink-0', className)}>
      <path d={SHIELD} className={cn(style.body, style.trim)} strokeWidth="2" strokeLinejoin="round" />
      <path
        d="M20 6.6 31.6 11v11c0 8.4-5 14.9-11.6 19.1"
        fill="none"
        className="stroke-white/20"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {Array.from({ length: tier }, (_, index) => {
        const y = top + index * gap;
        return (
          <path
            key={index}
            d={`M13 ${y + 4} 20 ${y} 27 ${y + 4}`}
            fill="none"
            className={style.mark}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      })}
    </svg>
  );
};

/** The referee's yellow card, with a tick on it: you called it. */
export const CalledItIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('size-5 shrink-0', className)}>
    <g transform="rotate(-10 11 13)">
      <rect
        x="4.5"
        y="4"
        width="12"
        height="17"
        rx="2"
        className="fill-referee stroke-referee-deep"
        strokeWidth="1.4"
      />
      <path
        d="m7.6 12.8 2.3 2.4 4.3-5"
        fill="none"
        className="stroke-referee-ink"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <path
      d="M18.9 4.1 20.2 1.9M20 5.7l2.4-.9M20 7.5l2.4.9"
      className="stroke-pitch"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

const BALL = { cx: 15, cy: 12, r: 7.2 } as const;
const PANEL_RADIUS = 2.9;
const EDGE_PANEL_DISTANCE = 7.7;
const EDGE_PANEL_RADIUS = 2.7;
const DIRECTIONS = [0, 72, 144, 216, 288] as const;

/** The classic ball: a centre panel, five edge panels cut off by the outline, and the seams between. */
const BALL_PANELS = [
  pentagon(BALL.cx, BALL.cy, PANEL_RADIUS, 0),
  ...DIRECTIONS.map((degrees) => {
    const centre = along(BALL.cx, BALL.cy, degrees, EDGE_PANEL_DISTANCE);
    return pentagon(centre.x, centre.y, EDGE_PANEL_RADIUS, degrees + 180);
  }),
].join('');
const BALL_SEAMS = DIRECTIONS.map((degrees) => {
  const from = along(BALL.cx, BALL.cy, degrees, PANEL_RADIUS);
  const to = along(BALL.cx, BALL.cy, degrees, EDGE_PANEL_DISTANCE - EDGE_PANEL_RADIUS);
  return `M${from.x.toFixed(2)} ${from.y.toFixed(2)}L${to.x.toFixed(2)} ${to.y.toFixed(2)}`;
}).join('');

/** A ball on the move, chalk lines trailing behind it: right picks in a row. */
export const StreakIcon = ({ className }: IconProps) => {
  const clipId = useId();
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('size-5 shrink-0', className)}>
      <path
        d="M1 9.2h4.4M.4 12h5.2M1 14.8h4.4"
        className="stroke-pitch"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <clipPath id={clipId}>
        <circle cx={BALL.cx} cy={BALL.cy} r={BALL.r} />
      </clipPath>
      <circle cx={BALL.cx} cy={BALL.cy} r={BALL.r} className="fill-surface" />
      <g clipPath={`url(#${clipId})`}>
        <path d={BALL_PANELS} className="fill-ink" />
        <path d={BALL_SEAMS} className="stroke-ink" strokeWidth="1" />
      </g>
      <circle cx={BALL.cx} cy={BALL.cy} r={BALL.r} fill="none" className="stroke-ink" strokeWidth="1.4" />
    </svg>
  );
};

/** Small arrow chevrons for the edges of a division: up in green, down in red, a dash for safe. */
export const ZoneMarker = ({ zone, className }: IconProps & { readonly zone: DivisionZone }) => (
  <svg viewBox="0 0 12 12" aria-hidden="true" className={cn('size-3 shrink-0', className)}>
    {zone === 'promotion' ? (
      <path
        d="M2.2 8 6 4.2 9.8 8"
        fill="none"
        className="stroke-win"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ) : zone === 'relegation' ? (
      <path
        d="M2.2 4 6 7.8 9.8 4"
        fill="none"
        className="stroke-danger"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ) : (
      <path d="M3 6h6" className="stroke-mute/60" strokeWidth="2" strokeLinecap="round" />
    )}
  </svg>
);

/** A football shirt, its collar at the top centre. */
const SHIRT =
  'M8 3.5 5.2 4.6 2.5 7.6l2 2.3 1.5-1.3V15h8V8.6l1.5 1.3 2-2.3-2.7-3-2.8-1.1c-.4 1.2-1.6 2-3 2s-2.6-.8-3-2Z';

/** Two shirts squaring up: this week's head-to-head. */
export const HeadToHeadIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('size-5 shrink-0', className)}>
    <path
      d={SHIRT}
      transform="translate(-1.5 3) scale(.78)"
      className="fill-pitch stroke-pitch-night"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d={SHIRT}
      transform="translate(12 3) scale(.78)"
      className="fill-referee stroke-referee-deep"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M11.2 9.5 12 12l.8-2.5M12 13.2v.3"
      fill="none"
      className="stroke-ink"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
