'use client';

import { Check, Pause, Play, X } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/cn';

const CONFETTI = Array.from({ length: 22 }, (_, index) => {
  const angle = (index / 22) * Math.PI * 2;
  const reach = 70 + (index % 4) * 26;
  return {
    x: Math.cos(angle) * reach * 1.4,
    y: Math.sin(angle) * reach,
    colour: ['#ffd23f', '#ffffff', '#ff6b5e', '#5ec8ff'][index % 4],
    turn: index * 47,
  };
});

/** Paper flying out from the middle of whatever holds it. */
export const Confetti = ({ delay = 0 }: { readonly delay?: number }) => (
  <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2">
    {CONFETTI.map((bit, index) => (
      <motion.span
        key={index}
        className="absolute h-2.5 w-1.5 rounded-[1px]"
        style={{ background: bit.colour }}
        initial={{ x: 0, y: 0, rotate: 0, opacity: 0 }}
        animate={{ x: bit.x, y: [0, bit.y, bit.y + 50], rotate: bit.turn, opacity: [0, 1, 0] }}
        transition={{ delay, duration: 1.2, ease: 'easeOut' }}
      />
    ))}
  </span>
);

/** The big word across the pitch after a kick. Give it a new key to show it again. */
export const Flash = ({
  text,
  isGood,
  delay = 0.35,
}: {
  readonly text: string;
  readonly isGood: boolean;
  readonly delay?: number;
}) => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 grid place-items-center">
    {isGood ? <Confetti delay={delay} /> : null}
    <motion.p
      className={cn(
        'px-3 text-center font-display text-[2.75rem] leading-none font-bold uppercase italic [text-shadow:0_3px_0_rgb(0_0_0/0.45)]',
        isGood ? 'text-referee' : 'text-white',
      )}
      initial={{ scale: 0.4, opacity: 0 }}
      animate={{ scale: [0.4, 1.15, 1, 1], opacity: [0, 1, 1, 0] }}
      transition={{ delay, duration: 1.3, times: [0, 0.2, 0.75, 1] }}
    >
      {text}
    </motion.p>
  </div>
);

/** One mark per go: a tick, a cross, or still to come. */
export const Attempts = ({
  results,
  total,
}: {
  readonly results: readonly boolean[];
  readonly total: number;
}) => (
  <ol aria-hidden="true" className="mt-2 flex justify-center gap-1.5">
    {Array.from({ length: total }, (_, index) => {
      const result = results[index];
      return (
        <motion.li
          key={`${index}-${result}`}
          initial={result === undefined ? false : { scale: 0.4 }}
          animate={{ scale: 1 }}
          className={cn(
            'grid aspect-square w-full max-w-8 place-items-center rounded-full text-white',
            result === undefined
              ? 'border-2 border-white/25 bg-white/10'
              : result
                ? 'bg-[#1f9d5c]'
                : 'bg-danger',
          )}
        >
          {result === undefined ? null : result ? <Check className="size-3/5" /> : <X className="size-3/5" />}
        </motion.li>
      );
    })}
  </ol>
);

/** The panel under a pitch: what just happened, the score, and each go so far. */
export const Scoreboard = ({
  message,
  detail,
  results,
  total,
}: {
  readonly message: string;
  readonly detail: string;
  readonly results: readonly boolean[];
  readonly total: number;
}) => (
  <div className="mt-3 rounded-xl bg-[linear-gradient(#16212b,#0b1218)] p-3 text-white shadow-card">
    <p role="status" className="flex items-center justify-between gap-3">
      <span className="font-display text-title font-bold text-referee uppercase italic">{message}</span>
      <span className="text-small font-semibold tabular-nums">{detail}</span>
    </p>
    <Attempts results={results} total={total} />
  </div>
);

/** A ring spreading out from where something was struck. Give it a new key to show it again. */
export const Ripple = ({ x, y }: { readonly x: string | number; readonly y: string | number }) => (
  <motion.span
    aria-hidden="true"
    className="pointer-events-none absolute z-20 -mt-8 -ml-8 size-16 rounded-full border-4 border-white"
    style={{ left: x, top: y }}
    initial={{ scale: 0.2, opacity: 0.9 }}
    animate={{ scale: 1.6, opacity: 0 }}
    transition={{ duration: 0.45, ease: 'easeOut' }}
  />
);

/** A power bar. `zone` marks the part worth stopping in. */
export const PowerMeter = ({
  value,
  zone,
}: {
  readonly value: number;
  readonly zone?: { readonly from: number; readonly width: number };
}) => (
  <div
    role="img"
    aria-label="Power"
    className="relative mt-3 h-6 overflow-hidden rounded-full border-2 border-ink/80 bg-ink/90"
  >
    <div
      className="h-full bg-[linear-gradient(90deg,#2fbf71,#ffd23f,#ff4d4d)]"
      style={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}
    />
    <span
      aria-hidden="true"
      className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_calc(10%-2px),rgb(0_0_0/0.45)_calc(10%-2px)_10%)]"
    />
    {zone ? (
      <span
        aria-hidden="true"
        className="absolute inset-y-0 border-x-2 border-white bg-white/40"
        style={{ left: `${zone.from}%`, width: `${zone.width}%` }}
      />
    ) : null}
    <span
      aria-hidden="true"
      className="absolute inset-y-0 -ml-0.5 w-1 bg-white"
      style={{ left: `${value}%` }}
    />
  </div>
);

/** A small pause button in the corner of a live pitch. */
export const PauseButton = ({ onClick }: { readonly onClick: () => void }) => (
  <button
    type="button"
    aria-label="Pause"
    onPointerDown={(event) => event.stopPropagation()}
    onClick={onClick}
    className="absolute top-2 right-2 z-40 grid size-11 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm hover:bg-black/60"
  >
    <Pause aria-hidden="true" className="size-5" fill="currentColor" />
  </button>
);

/** Covers the pitch while paused. */
export const PausedOverlay = ({ onResume }: { readonly onResume: () => void }) => (
  <div
    role="dialog"
    aria-label="Paused"
    className="absolute inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-[2px]"
    onPointerDown={(event) => event.stopPropagation()}
  >
    <div className="grid justify-items-center gap-3">
      <p className="font-display text-heading font-bold text-white uppercase italic">Paused</p>
      <button
        type="button"
        autoFocus
        onClick={onResume}
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-referee px-6 font-semibold text-referee-ink hover:bg-referee/90"
      >
        <Play aria-hidden="true" className="size-5" fill="currentColor" />
        Resume
      </button>
      <p className="text-caption text-white/70">Press P or Esc to resume</p>
    </div>
  </div>
);
