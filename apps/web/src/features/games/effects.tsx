'use client';

import { Check, X } from 'lucide-react';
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
        'font-display text-[3.5rem] leading-none font-bold uppercase italic [text-shadow:0_3px_0_rgb(0_0_0/0.45)]',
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
            result === undefined ? 'border-2 border-line bg-surface' : result ? 'bg-pick' : 'bg-danger',
          )}
        >
          {result === undefined ? null : result ? <Check className="size-3/5" /> : <X className="size-3/5" />}
        </motion.li>
      );
    })}
  </ol>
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
