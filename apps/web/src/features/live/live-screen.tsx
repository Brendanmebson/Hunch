'use client';

import type { Fixture } from '@hunch/types';
import { useMemo, useState } from 'react';
import { LeagueLogo } from '@/components/crest';
import { cn } from '@/lib/cn';
import { leagueLogoFor } from '@/lib/football-logos';
import { useAllFixturesQuery } from '@/lib/data/queries';
import { leaguesOf } from '@/features/today/today-model';
import { LiveMatchCard } from './live-match-card';
import { groupLive } from './live-model';

const ALL = 'all';

const LeagueChipLogo = ({ league }: { readonly league: string }) => {
  const logo = leagueLogoFor(league);
  return logo ? <LeagueLogo src={logo} className="-ml-1.5 size-7" /> : null;
};

const chipClasses = (isOn: boolean) =>
  cn(
    'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-small font-medium transition-colors',
    isOn ? 'border-pick bg-pick text-pick-ink' : 'border-line bg-surface text-ink hover:border-pick',
  );

/** Every match on one screen, split into live, upcoming and finished, with league chips. */
export const LiveScreen = () => {
  const { data: fixtures } = useAllFixturesQuery();
  const [league, setLeague] = useState(ALL);
  const sections = useMemo(
    () => (fixtures ? groupLive(fixtures, league === ALL ? null : league) : undefined),
    [fixtures, league],
  );

  return (
    <section className="mx-auto max-w-[1320px] px-4 pt-6 pb-24 sm:px-6 sm:pt-8">
      <h1 className="font-hero text-page leading-none font-extrabold tracking-[-0.015em] italic">Live</h1>
      <p className="mt-3 max-w-[46ch] text-mute">
        Every match, as it happens. Tap one to make or read your picks.
      </p>

      <div
        role="group"
        aria-label="League"
        className="-mx-4 my-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
      >
        {[ALL, ...leaguesOf(fixtures ?? [])].map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={league === value}
            onClick={() => setLeague(value)}
            className={chipClasses(league === value)}
          >
            {value === ALL ? null : <LeagueChipLogo league={value} />}
                {value === ALL ? 'All football' : value}
          </button>
        ))}
      </div>

      {sections ? (
        <>
          <LiveGroup title="Live now" fixtures={sections.live} empty="Nothing live right now." />
          <LiveGroup
            title="Coming up"
            fixtures={sections.upcoming}
            empty="No upcoming matches in this league."
          />
          <LiveGroup title="Finished" fixtures={sections.finished} empty="No results yet." />
        </>
      ) : (
        <div
          className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-3.5"
          aria-busy="true"
        >
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-56 animate-pulse rounded-xl bg-surface" />
          ))}
        </div>
      )}
    </section>
  );
};

type LiveGroupProps = {
  readonly title: string;
  readonly fixtures: readonly Fixture[];
  readonly empty: string;
};

const LiveGroup = ({ title, fixtures, empty }: LiveGroupProps) => (
  <section className="mb-8" aria-label={title}>
    <h2 className="mb-3 font-display text-heading font-bold">{title}</h2>
    {fixtures.length ? (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-3.5">
        {fixtures.map((fixture) => (
          <LiveMatchCard key={fixture.id} fixture={fixture} />
        ))}
      </div>
    ) : (
      <p className="text-mute">{empty}</p>
    )}
  </section>
);
