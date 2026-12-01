'use client';

import { cn } from '@/lib/cn';

type ClubChipsProps = {
  readonly label: string;
  readonly clubs: readonly string[];
  readonly selected: readonly string[];
  readonly limit: number;
  /** Clubs that can't be picked here because they're picked somewhere that rules them out. */
  readonly unavailable: readonly string[];
  readonly disabled: boolean;
  readonly onToggle: (club: string) => void;
};

/** Pick up to `limit` clubs. Once the limit is reached the rest wait until one is taken off. */
export const ClubChips = ({
  label,
  clubs,
  selected,
  limit,
  unavailable,
  disabled,
  onToggle,
}: ClubChipsProps) => {
  const isFull = selected.length >= limit;
  return (
    <fieldset>
      <legend className="mb-2 flex w-full justify-between gap-2 text-small font-semibold">
        {label}
        <span className="font-normal text-mute tabular-nums">
          {selected.length} of {limit}
        </span>
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {clubs.map((club) => {
          const isOn = selected.includes(club);
          const isBlocked = !isOn && (isFull || unavailable.includes(club));
          return (
            <button
              key={club}
              type="button"
              aria-pressed={isOn}
              disabled={disabled || isBlocked}
              onClick={() => onToggle(club)}
              className={cn(
                'inline-flex min-h-11 items-center rounded-full border px-3.5 text-small font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45',
                isOn
                  ? 'border-pick bg-pick text-pick-ink'
                  : 'border-line bg-canvas text-ink enabled:hover:border-pick',
              )}
            >
              {club}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
};
