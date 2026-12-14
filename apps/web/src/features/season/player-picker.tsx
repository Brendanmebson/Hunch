'use client';

import type { SeasonPlayer } from '@hunch/types';
import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { PlayerPhoto } from '@/components/player-photo';
import { cn } from '@/lib/cn';

type PlayerPickerProps = {
  readonly label: string;
  readonly hint: string;
  /** Who won it last time. */
  readonly past?: ReactNode;
  readonly players: readonly SeasonPlayer[];
  readonly value: string | null;
  readonly disabled: boolean;
  /** A row to swipe through, or every face at once. */
  readonly layout: 'row' | 'grid';
  readonly onChange: (player: string | null) => void;
};

/** Pick one footballer by their photo. Tapping the pick again takes it back. */
export const PlayerPicker = ({
  label,
  hint,
  past,
  players,
  value,
  disabled,
  layout,
  onChange,
}: PlayerPickerProps) => (
  <fieldset className="min-w-0">
    <legend className="flex w-full flex-wrap justify-between gap-x-2 text-small font-semibold">
      {label}
      <span className="font-normal text-mute">{value ?? 'No pick yet'}</span>
    </legend>
    <p className="mb-2 text-caption text-mute">{hint}</p>
    {past}
    <div
      className={cn(
        layout === 'row'
          ? 'flex snap-x gap-2 overflow-x-auto pb-2'
          : 'grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-2',
      )}
    >
      {players.map((player) => {
        const isOn = player.name === value;
        return (
          <button
            key={player.name}
            type="button"
            title={`${player.name}, ${player.club}`}
            aria-label={`${player.name}, ${player.club}`}
            aria-pressed={isOn}
            disabled={disabled}
            onClick={() => onChange(isOn ? null : player.name)}
            className={cn(
              'relative flex snap-start flex-col items-center gap-1.5 rounded-lg border-2 px-1.5 py-2.5 transition-colors disabled:cursor-not-allowed',
              layout === 'row' && 'w-24 shrink-0',
              isOn ? 'border-pick bg-pick/10' : 'border-line bg-canvas enabled:hover:border-pick',
            )}
          >
            <PlayerPhoto name={player.name} club={player.club} className="size-16" />
            <span className="line-clamp-3 text-center text-caption leading-tight font-medium">
              {player.name}
            </span>
            {isOn ? (
              <span className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-pick text-pick-ink">
                <Check aria-hidden="true" className="size-3" />
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  </fieldset>
);
