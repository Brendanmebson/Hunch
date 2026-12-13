'use client';

import { motion } from 'motion/react';
import { useId, type Ref } from 'react';
import { BALL_PENTAGONS, BALL_SEAMS } from './ball-geometry';

type FootballProps = {
  readonly className?: string;
  /** Degrees the panels turn to. The light stays where it is, as on a real ball. */
  readonly spin?: number;
  readonly spinSeconds?: number;
  /** For games that turn the panels themselves, every frame. */
  readonly patternRef?: Ref<SVGGElement>;
};

const Panels = () => (
  <>
    {/* Keeps the group's box square, so it turns about the middle of the ball. */}
    <rect width="100" height="100" fill="none" />
    <path d={BALL_SEAMS} fill="none" stroke="#fff" strokeWidth="1.2" transform="translate(0.6 0.7)" />
    <path d={BALL_SEAMS} fill="none" stroke="#9a9a94" strokeWidth="1" strokeLinecap="round" />
    <path d={BALL_PENTAGONS} fill="#17181c" stroke="#17181c" strokeLinejoin="round" strokeWidth="0.8" />
  </>
);

/** A 32-panel leather football, lit from the top left. */
export const Football = ({ className, spin = 0, spinSeconds = 0.5, patternRef }: FootballProps) => {
  const id = useId();
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-leather`} cx="36%" cy="30%" r="72%">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.7" stopColor="#ececE6" />
          <stop offset="1" stopColor="#c4c4bd" />
        </radialGradient>
        <radialGradient id={`${id}-shade`} cx="38%" cy="32%" r="68%">
          <stop offset="0.45" stopColor="#000" stopOpacity="0" />
          <stop offset="0.8" stopColor="#000" stopOpacity="0.22" />
          <stop offset="1" stopColor="#000" stopOpacity="0.62" />
        </radialGradient>
        <radialGradient id={`${id}-gloss`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-ball`}>
          <circle cx="50" cy="50" r="48" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-ball)`}>
        <circle cx="50" cy="50" r="48" fill={`url(#${id}-leather)`} />
        {patternRef ? (
          <g ref={patternRef} style={{ transformOrigin: '50px 50px' }}>
            <Panels />
          </g>
        ) : (
          <motion.g
            initial={false}
            animate={{ rotate: spin }}
            transition={{ duration: spinSeconds, ease: 'easeOut' }}
          >
            <Panels />
          </motion.g>
        )}
        <circle cx="50" cy="50" r="48" fill={`url(#${id}-shade)`} />
        <ellipse cx="34" cy="27" rx="17" ry="11" transform="rotate(-32 34 27)" fill={`url(#${id}-gloss)`} />
      </g>
      <circle cx="50" cy="50" r="48" fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="1" />
    </svg>
  );
};
