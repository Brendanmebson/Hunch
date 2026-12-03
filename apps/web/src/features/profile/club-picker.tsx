'use client';

import { CLUB_LEAGUES, CLUBS } from '@hunch/scoring';
import { Check, Search } from 'lucide-react';
import { useId, useState } from 'react';
import { Crest } from '@/components/crest';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';

const ALL = 'All';

type ClubPickerProps = {
  readonly value: string | null;
  readonly onChange: (club: string) => void;
  readonly disabled?: boolean;
};

/** Every club a player can support, filtered by league or by name. One pick at a time, like a radio group. */
export const ClubPicker = ({ value, onChange, disabled = false }: ClubPickerProps) => {
  const searchId = useId();
  const [league, setLeague] = useState<string>(ALL);
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const clubs = CLUBS.filter(
    (club) =>
      (league === ALL || club.league === league) && (!needle || club.name.toLowerCase().includes(needle)),
  );

  return (
    <div>
      <label htmlFor={searchId} className="sr-only">
        Search clubs
      </label>
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-mute"
        />
        <Input
          id={searchId}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search clubs"
          autoComplete="off"
          className="pl-10"
          disabled={disabled}
        />
      </div>

      <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="League">
        {[ALL, ...CLUB_LEAGUES].map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={league === name}
            onClick={() => setLeague(name)}
            className={cn(
              'inline-flex min-h-9 shrink-0 items-center rounded-full border px-3 text-caption font-semibold whitespace-nowrap transition-colors',
              league === name
                ? 'border-contrast bg-contrast text-contrast-ink'
                : 'border-line bg-surface text-ink hover:border-pick',
            )}
          >
            {name}
          </button>
        ))}
      </div>

      <div
        role="radiogroup"
        aria-label="Favourite club"
        className="mt-3 grid max-h-[22rem] grid-cols-[repeat(auto-fill,minmax(6.25rem,1fr))] gap-2 overflow-y-auto p-0.5"
      >
        {clubs.map((club) => {
          const isPicked = club.name === value;
          return (
            <button
              key={club.name}
              type="button"
              role="radio"
              aria-checked={isPicked}
              disabled={disabled}
              onClick={() => onChange(club.name)}
              className={cn(
                'relative flex flex-col items-center gap-1.5 rounded-xl border-2 px-1.5 pt-3 pb-2 text-center transition-[border-color,background-color,transform] duration-150 active:scale-[0.96]',
                isPicked ? 'border-pick bg-pick/8' : 'border-transparent bg-soft hover:border-line',
              )}
            >
              <Crest teamName={club.name} colour={club.colour} className="size-11" />
              <span className="text-caption leading-tight font-semibold">{club.name}</span>
              {isPicked ? (
                <span className="absolute top-1.5 right-1.5 grid size-5 place-items-center rounded-full bg-pick text-pick-ink">
                  <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
                </span>
              ) : null}
            </button>
          );
        })}
        {clubs.length ? null : (
          <p className="col-span-full py-6 text-center text-small text-mute">No club by that name yet.</p>
        )}
      </div>
    </div>
  );
};
