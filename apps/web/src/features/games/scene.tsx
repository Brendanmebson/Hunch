'use client';

import { motion } from 'motion/react';
import type { CSSProperties, ReactNode, Ref } from 'react';
import { cn } from '@/lib/cn';

/** Floodlights, then three sizes of dots that read as a crowd at night. */
const CROWD = [
  'radial-gradient(60% 45% at 8% 0%, rgb(255 250 220 / 0.35), transparent 70%)',
  'radial-gradient(60% 45% at 92% 0%, rgb(255 250 220 / 0.35), transparent 70%)',
  'linear-gradient(rgb(6 20 30 / 0.9), rgb(6 20 30 / 0.15) 70%)',
  'radial-gradient(circle, #ffd23f 1.6px, transparent 2.4px) 0 0 / 23px 17px',
  'radial-gradient(circle, #e8e8e2 1.8px, transparent 2.6px) 9px 6px / 19px 13px',
  'radial-gradient(circle, #d0473f 1.8px, transparent 2.6px) 4px 3px / 29px 11px',
  'radial-gradient(circle, #3f78c9 1.8px, transparent 2.6px) 13px 9px / 17px 15px',
  'linear-gradient(#0b1f2b, #1d3a3f)',
].join(', ');

const GRASS =
  'radial-gradient(90% 100% at 50% 0%, rgb(255 255 255 / 0.12), transparent 70%), repeating-linear-gradient(#218048 0 18px, #1c6f3e 18px 36px)';

type StadiumProps = {
  /** How far down the grass starts, in percent. */
  readonly horizon: number;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly ref?: Ref<HTMLDivElement>;
  readonly children: ReactNode;
};

/** A night match: crowd, advertising boards and mown grass behind whatever the game draws. */
export const Stadium = ({ horizon, className, style, ref, children }: StadiumProps) => (
  <div
    ref={ref}
    className={cn('relative isolate overflow-hidden rounded-xl bg-pitch', className)}
    style={style}
  >
    <div
      aria-hidden="true"
      className="absolute inset-x-0 top-0 -z-10"
      style={{ height: `${horizon}%`, background: CROWD }}
    />
    <div
      aria-hidden="true"
      className="absolute inset-x-0 -z-10 flex h-4 -translate-y-full justify-around overflow-hidden border-t border-white/30 bg-pitch text-[10px] leading-4 font-bold tracking-widest whitespace-nowrap text-referee"
      style={{ top: `${horizon}%` }}
    >
      {Array.from({ length: 8 }, (_, index) => (
        <span key={index}>HUNCH</span>
      ))}
    </div>
    <div
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 -z-10"
      style={{ top: `${horizon}%`, background: GRASS }}
    />
    {children}
  </div>
);

const NET_COLUMNS = Array.from({ length: 15 }, (_, index) => 6 + index * 6.3);
const NET_ROWS = Array.from({ length: 9 }, (_, index) => 14 + index * 10.5);
const POST = 'absolute rounded-sm bg-[linear-gradient(135deg,#fff_40%,#b9bfc4)] shadow-sm';

/** Posts, bar and net, sized by whoever places it. A new `hit` shakes the net. */
export const Goal = ({
  className,
  style,
  hit,
}: {
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly hit?: number;
}) => (
  <div aria-hidden="true" className={cn('absolute', className)} style={style}>
    <motion.svg
      key={hit ?? 0}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="absolute inset-0 size-full fill-none stroke-white/35"
      animate={hit ? { scaleX: [1, 1.04, 0.98, 1], scaleY: [1, 1.08, 0.97, 1] } : {}}
      transition={{ delay: 0.4, duration: 0.45 }}
    >
      <path
        vectorEffect="non-scaling-stroke"
        d={[
          ...NET_COLUMNS.map((x) => `M${x} 12V100`),
          ...NET_ROWS.map((y) => `M6 ${y}H94`),
          'M0 0 6 12H94L100 0M6 12V100M94 12V100M0 34 6 42M0 68 6 72M100 34 94 42M100 68 94 72',
        ].join('')}
      />
    </motion.svg>
    <span className={cn(POST, 'inset-y-0 left-0 w-1.5')} />
    <span className={cn(POST, 'inset-y-0 right-0 w-1.5')} />
    <span className={cn(POST, 'inset-x-0 top-0 h-1.5')} />
  </div>
);
