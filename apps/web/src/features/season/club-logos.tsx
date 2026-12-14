'use client';

import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { Crest } from '@/components/crest';
import { cn } from '@/lib/cn';

/** For the badge of a club with no crest file. */
const BADGE_COLOUR = '#0d5c3a';

type ClubLogosProps = {
  readonly label: string;
  /** Shown above the crests, such as last season's winner. */
  readonly note?: ReactNode;
  readonly clubs: readonly string[];
  readonly selected: readonly string[];
  readonly limit: number;
  /** Clubs that can't be picked here because they're picked somewhere that rules them out. */
  readonly unavailable: readonly string[];
  readonly disabled: boolean;
  readonly onToggle: (club: string) => void;
};

/**
 * Pick up to `limit` clubs by their crests. With one place, tapping another club swaps to it; with
 * more, the rest wait until one is taken off.
 */
export const ClubLogos = ({
  label,
  note,
  clubs,
  selected,
  limit,
  unavailable,
  disabled,
  onToggle,
}: ClubLogosProps) => {
  const isFull = limit > 1 && selected.length >= limit;
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 flex w-full justify-between gap-2 text-small font-semibold">
        {label}
        <span className="font-normal text-mute tabular-nums">
          {selected.length} of {limit}
        </span>
      </legend>
      {note}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-2">
        {clubs.map((club) => {
          const isOn = selected.includes(club);
          const isBlocked = !isOn && (isFull || unavailable.includes(club));
          return (
            <button
              key={club}
              type="button"
              title={club}
              aria-label={club}
              aria-pressed={isOn}
              disabled={disabled || isBlocked}
              onClick={() => onToggle(club)}
              className={cn(
                'relative grid aspect-square place-items-center rounded-lg border-2 transition-colors disabled:cursor-not-allowed',
                isOn ? 'border-pick bg-pick/10' : 'border-line bg-canvas enabled:hover:border-pick',
                isBlocked && 'opacity-35',
              )}
            >
              <Crest teamName={club} colour={BADGE_COLOUR} className="size-10 text-caption" />
              {isOn ? (
                <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-pick text-pick-ink">
                  <Check aria-hidden="true" className="size-3" />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
};
