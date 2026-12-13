'use client';

import { motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { CAST, CharacterFace, type CharacterId } from './characters';

const stride = (isRunning: boolean, delay: number) =>
  isRunning
    ? { animate: { y: [0, -5, 0] }, transition: { repeat: Infinity, duration: 0.36, delay } }
    : { animate: { y: 0 } };

/** Kit, arms and legs. The legs take turns lifting when running. */
const Body = ({ colour, isRunning }: { readonly colour: string; readonly isRunning: boolean }) => (
  <svg viewBox="0 0 48 46" className="block w-full overflow-visible" aria-hidden="true">
    {[
      { d: 'M19 27V39', boot: 'M15 39h7v4h-8z', delay: 0 },
      { d: 'M29 27V39', boot: 'M26 39h7l1 4h-8z', delay: 0.18 },
    ].map((leg) => (
      <motion.g key={leg.d} {...stride(isRunning, leg.delay)}>
        <path d={leg.d} stroke="#8a5a3c" strokeWidth="6" strokeLinecap="round" />
        <path d={leg.boot} fill="#14141a" />
      </motion.g>
    ))}
    <path d="M14 22h20l2 10-9 1-3-5-3 5-9-1z" fill="#14141a" />
    <path d="M13 6 5 18M35 6l8 12" stroke="#8a5a3c" strokeWidth="5" strokeLinecap="round" />
    <path
      d="M15 2h18l8 8-5 6-3-3v13H15V13l-3 3-5-6z"
      fill={colour}
      stroke="#fff"
      strokeOpacity="0.7"
      strokeWidth="1.2"
    />
  </svg>
);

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
  <span aria-hidden="true" className={cn('relative block w-12', className)}>
    <CharacterFace who={who} className="relative z-10 mx-auto size-9 ring-2 ring-white/80" />
    <span className="-mt-1 block">
      <Body colour={CAST[who].colour} isRunning={isRunning} />
    </span>
    <span className="absolute inset-x-2 -bottom-1 -z-10 h-2 rounded-[50%] bg-black/35 blur-[2px]" />
  </span>
);

/** You, seen from behind, in the yellow shirt. */
export const Runner = ({
  className,
  isRunning,
}: {
  readonly className?: string;
  readonly isRunning: boolean;
}) => (
  <span aria-hidden="true" className={cn('block w-11', className)}>
    <span className="relative z-10 mx-auto block size-7 rounded-full bg-[#1c120c] ring-2 ring-white/70" />
    <span className="-mt-1 block">
      <Body colour="#e8b400" isRunning={isRunning} />
    </span>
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
