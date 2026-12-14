'use client';

import { motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { AvatarFigure } from '@/features/profile/avatar-figure';
import { CAST, type CharacterId } from './characters';

const bob = (isRunning: boolean) =>
  isRunning
    ? { animate: { y: [0, -4, 0], rotate: [-3, 3, -3] }, transition: { repeat: Infinity, duration: 0.42 } }
    : { animate: { y: 0, rotate: 0 } };

/** A member of the cast, standing on the pitch. */
export const Player = ({
  who,
  className,
  isRunning = false,
}: {
  readonly who: CharacterId;
  readonly className?: string;
  readonly isRunning?: boolean;
}) => (
  <span aria-hidden="true" className={cn('relative block w-14', className)}>
    <motion.span className="block origin-bottom" {...bob(isRunning)}>
      <AvatarFigure
        outfit={{ ...CAST[who].outfit, backdrop: 'bg-none' }}
        clubColour={CAST[who].colour}
        className="block aspect-[4/5] w-full"
      />
    </motion.span>
  </span>
);

export type Pose = 'stand' | 'run' | 'kick';

/** One leg from behind, hinged at the hip, so it can lift in a run or swing into a kick. */
const Leg = ({
  x,
  pose,
  isKicker = false,
}: {
  readonly x: number;
  readonly pose: Pose;
  readonly isKicker?: boolean;
}) => (
  <g
    className={cn(pose === 'run' && 'motion-safe:animate-[leg-lift_0.3s_ease-in-out_infinite]')}
    style={{
      transformOrigin: `${x}px 45px`,
      animationDelay: isKicker ? '0.15s' : undefined,
      transform: pose === 'kick' && isKicker ? 'rotate(-48deg)' : undefined,
      transition: 'transform 120ms ease-out',
    }}
  >
    <path d={`M${x} 45v13`} stroke="#8a5a3c" strokeWidth="6" strokeLinecap="round" />
    <path d={`M${x} 53v6`} stroke="#e8b400" strokeWidth="6.5" />
    <path d={`M${x - 4} 59h8v5h-8z`} fill="#14141a" />
  </g>
);

/** You, seen from behind, in the yellow number 10. */
export const Runner = ({
  className,
  isRunning,
  pose = isRunning ? 'run' : 'stand',
}: {
  readonly className?: string;
  readonly isRunning: boolean;
  readonly pose?: Pose;
}) => (
  <span aria-hidden="true" className={cn('block w-12', className)}>
    <motion.span className="block origin-bottom" {...bob(isRunning)}>
      <svg viewBox="0 0 48 66" className="block w-full overflow-visible">
        <ellipse cx="24" cy="63" rx="14" ry="3" fill="#000" opacity="0.25" />
        <Leg x={19} pose={pose} />
        <Leg x={29} pose={pose} isKicker />
        <path d="M14 39h20l2 11-9 1-3-6-3 6-9-1z" fill="#14141a" />
        <path d="M13 24 6 36M35 24l7 12" stroke="#8a5a3c" strokeWidth="5" strokeLinecap="round" />
        <path d="M15 20h18l8 8-5 6-3-3v11H15V31l-3 3-5-6z" fill="#ffd23f" stroke="#8a6a00" />
        <text x="24" y="36" textAnchor="middle" fontSize="11" fontWeight="800" fill="#14141a">
          10
        </text>
        <path d="M20 15h8v6h-8z" fill="#8a5a3c" />
        <circle cx="14.5" cy="11" r="2.5" fill="#8a5a3c" />
        <circle cx="33.5" cy="11" r="2.5" fill="#8a5a3c" />
        <circle cx="24" cy="10" r="9.5" fill="#1c120c" />
        <path d="M19 16q5 3 10 0" stroke="#8a5a3c" strokeWidth="2" fill="none" />
      </svg>
    </motion.span>
  </span>
);

/** How long the run-up takes before the ball is struck. */
export const RUN_UP_MS = 550;

/**
 * You at the bottom of the frame, half out of shot until you take the kick, then
 * running up to the ball in the middle.
 */
export const KickTaker = ({ pose }: { readonly pose: Pose }) => {
  const isAway = pose === 'stand';
  return (
    <motion.div
      className="pointer-events-none absolute bottom-0 left-1/2 z-10 -ml-24 w-20 sm:-ml-28 sm:w-24"
      initial={false}
      animate={isAway ? { x: -20, y: '46%', scale: 1.1 } : { x: 30, y: '-12%', scale: 0.9 }}
      transition={{ duration: isAway ? 0.3 : RUN_UP_MS / 1000, ease: 'easeIn' }}
    >
      <Runner isRunning={pose === 'run'} pose={pose} className="w-full" />
    </motion.div>
  );
};

/** A keeper's glove. */
export const Glove = ({ className }: { readonly className?: string }) => (
  <svg viewBox="0 0 40 44" className={className} aria-hidden="true">
    <path
      d="M9 27 4 19q0-4 4-3l4 5V7q3-4 5 0v11V4q3-4 6 0v14V6q3-4 6 0v14l1-9q4-3 5 1l-2 18q-2 7-7 8H16q-5-2-7-11z"
      fill="#fff"
      stroke="#14141a"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M14 36h17v6H16z" fill="#ffd23f" stroke="#14141a" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);
