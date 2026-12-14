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

/** You, seen from behind, in the yellow number 10. */
export const Runner = ({
  className,
  isRunning,
}: {
  readonly className?: string;
  readonly isRunning: boolean;
}) => (
  <span aria-hidden="true" className={cn('block w-12', className)}>
    <motion.span className="block origin-bottom" {...bob(isRunning)}>
      <svg viewBox="0 0 48 66" className="block w-full">
        <ellipse cx="24" cy="63" rx="14" ry="3" fill="#000" opacity="0.25" />
        <path d="M19 45v13M29 45v13" stroke="#8a5a3c" strokeWidth="6" strokeLinecap="round" />
        <path d="M19 53v6M29 53v6" stroke="#e8b400" strokeWidth="6.5" />
        <path d="M15 59h8v5h-8zM25 59h8v5h-8z" fill="#14141a" />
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
