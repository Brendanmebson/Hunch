'use client';

import type { GameId } from '@hunch/scoring';
import { Heart, Infinity as InfinityIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { cn } from '@/lib/cn';
import { useGameStore } from './game-store';

/** Mistakes allowed in an endless run. */
export const ENDLESS_LIVES = 3;

/** Hearts for the lives left, and greyed ones for those lost. */
export const Lives = ({ left, total = ENDLESS_LIVES }: { readonly left: number; readonly total?: number }) => (
  <span role="img" aria-label={`${left} of ${total} lives left`} className="inline-flex items-center gap-0.5">
    {Array.from({ length: total }, (_, index) => (
      <Heart
        key={index}
        aria-hidden="true"
        className={cn('size-5', index < left ? 'fill-danger text-danger' : 'text-line')}
      />
    ))}
  </span>
);

/**
 * Classic or Endless. Endless has three lives and no end but your own: it keeps its own best
 * on this device and never touches the daily leaderboard or the coins.
 */
export const ModeSwitch = ({
  game,
  isEndless,
  onChange,
  isLocked = false,
  endlessNote,
}: {
  readonly game: GameId;
  readonly isEndless: boolean;
  readonly onChange: (isEndless: boolean) => void;
  /** Mid-run, the mode can't be changed. */
  readonly isLocked?: boolean;
  readonly endlessNote: string;
}) => {
  const best = useGameStore((state) => state.endlessBest[game]);
  // Games that aren't in a GameShell still need the saved bests loaded.
  useEffect(() => {
    void useGameStore.persist.rehydrate();
  }, []);
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface p-1.5">
      <div role="radiogroup" aria-label="Mode" className="flex gap-1">
        {([false, true] as const).map((endless) => (
          <button
            key={String(endless)}
            type="button"
            role="radio"
            aria-checked={isEndless === endless}
            disabled={isLocked}
            onClick={() => onChange(endless)}
            className={cn(
              'inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-small font-semibold disabled:cursor-not-allowed',
              isEndless === endless ? 'bg-pick text-pick-ink' : 'text-mute enabled:hover:text-ink',
            )}
          >
            {endless ? <InfinityIcon aria-hidden="true" className="size-4" /> : null}
            {endless ? 'Endless' : 'Classic'}
          </button>
        ))}
      </div>
      <p className="pr-2 text-caption text-mute">
        {isEndless
          ? best
            ? `${ENDLESS_LIVES} lives · your best: ${best}`
            : endlessNote
          : 'Counts for coins and the leaderboard'}
      </p>
    </div>
  );
};

/**
 * Lives for an endless run. `lose` takes one; check `isLast` first to know whether it ends the run.
 * Starting over is `reset`.
 */
export const useLives = () => {
  const [left, setLeft] = useState(ENDLESS_LIVES);
  const lose = useCallback(() => setLeft((count) => Math.max(0, count - 1)), []);
  const reset = useCallback(() => setLeft(ENDLESS_LIVES), []);
  /** One life left: the next mistake ends the run. */
  return { left, lose, reset, isOut: left <= 0, isLast: left === 1 };
};
