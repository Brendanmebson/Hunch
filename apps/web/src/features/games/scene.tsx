'use client';

import { motion } from 'motion/react';
import type { CSSProperties, PointerEventHandler, ReactNode, Ref } from 'react';
import { cn } from '@/lib/cn';

/** Dots that read as a crowd at night. */
export const CROWD_DOTS = [
  'radial-gradient(circle, #ffd23f 1.6px, transparent 2.4px) 0 0 / 23px 17px',
  'radial-gradient(circle, #e8e8e2 1.8px, transparent 2.6px) 9px 6px / 19px 13px',
  'radial-gradient(circle, #d0473f 1.8px, transparent 2.6px) 4px 3px / 29px 11px',
  'radial-gradient(circle, #3f78c9 1.8px, transparent 2.6px) 13px 9px / 17px 15px',
  'linear-gradient(#0b1f2b, #1d3a3f)',
].join(', ');

/** Two tiers of crowd under a dark roof. */
const CROWD = [
  // The roof's shadow, then the gap between the tiers.
  'linear-gradient(rgb(4 12 20) 0 9%, rgb(4 12 20 / 0.2) 30%, transparent 46%, rgb(4 12 20 / 0.95) 47% 53%, rgb(4 12 20 / 0.1) 62%)',
  // Dims the crowd so the net and ball read clearly against it.
  'linear-gradient(rgb(6 20 30 / 0.45), rgb(6 20 30 / 0.45))',
  CROWD_DOTS,
].join(', ');

/** Mown stripes, brighter where the floodlights meet. */
const GRASS =
  'radial-gradient(80% 90% at 50% 0%, rgb(255 255 255 / 0.18), transparent 70%), linear-gradient(transparent 55%, rgb(0 30 15 / 0.35)), repeating-linear-gradient(#23874c 0 16px, #1b6e3d 16px 34px)';

/** Camera flashes in the stand: where, as percentages of the stand, and when. */
const FLASHES = [
  [12, 62, 0],
  [31, 28, 1.4],
  [47, 70, 2.6],
  [68, 33, 0.8],
  [86, 66, 2],
  [93, 24, 3.2],
] as const;

/** A pylon of lamps in one top corner, with its glow. */
const Floodlight = ({ side }: { readonly side: 'left' | 'right' }) => (
  <span className={cn('absolute top-1.5', side === 'left' ? 'left-2' : 'right-2')}>
    <span className="absolute top-1/2 left-1/2 size-28 -translate-1/2 bg-[radial-gradient(circle,rgb(255_249_214/0.55),transparent_65%)]" />
    <span className="relative grid grid-cols-3 gap-0.5 rounded-sm bg-black/50 p-0.5">
      {Array.from({ length: 6 }, (_, index) => (
        <span key={index} className="size-1.5 rounded-full bg-[#fffbe0] shadow-[0_0_6px_#fff7c2]" />
      ))}
    </span>
  </span>
);

/** The goal line, the two boxes and the spot, seen from behind the kicker. */
const Markings = () => (
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full fill-none stroke-white/55">
    <path
      vectorEffect="non-scaling-stroke"
      strokeWidth="2"
      d="M0 6H100M25 6 17 36H83L75 6M11 6-6 78H106L89 6"
    />
  </svg>
);

type StadiumProps = {
  /** How far down the grass starts, in percent. */
  readonly horizon: number;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly onPointerDown?: PointerEventHandler<HTMLDivElement>;
  /** Replaces the standard pitch lines, for a scene that draws its own to scale. */
  readonly markings?: ReactNode;
  readonly ref?: Ref<HTMLDivElement>;
  readonly children: ReactNode;
};

/** A night match: floodlit stands, advertising boards and a marked pitch behind whatever the game draws. */
export const Stadium = ({
  horizon,
  className,
  style,
  onPointerDown,
  markings,
  ref,
  children,
}: StadiumProps) => (
  <div
    ref={ref}
    className={cn(
      'relative isolate overflow-hidden rounded-xl bg-pitch shadow-[0_10px_30px_rgb(6_20_30/0.25)] lg:[zoom:1.35]',
      className,
    )}
    style={style}
    onPointerDown={onPointerDown}
  >
    <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10" style={{ height: `${horizon}%` }}>
      <div className="absolute inset-0" style={{ background: CROWD }} />
      {FLASHES.map(([left, top, delay]) => (
        <span
          key={left}
          className="absolute size-1 rounded-full bg-white opacity-0 shadow-[0_0_6px_2px_white] motion-safe:animate-[camera-flash_4s_linear_infinite]"
          style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${delay}s` }}
        />
      ))}
      <Floodlight side="left" />
      <Floodlight side="right" />
    </div>
    <div
      aria-hidden="true"
      className="absolute inset-x-0 -z-10 flex h-4 -translate-y-full items-center justify-around overflow-hidden border-t border-white/25 bg-[#08301f] font-display text-[10px] leading-4 font-bold tracking-[0.3em] whitespace-nowrap text-referee/70"
      style={{ top: `${horizon}%` }}
    >
      {Array.from({ length: 4 }, (_, index) => (
        <span key={index}>HUNCH</span>
      ))}
    </div>
    <div
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 -z-10"
      style={{ top: `${horizon}%`, background: GRASS }}
    >
      {markings ?? <Markings />}
    </div>
    {children}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_50px_rgb(0_0_0/0.4)]"
    />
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
