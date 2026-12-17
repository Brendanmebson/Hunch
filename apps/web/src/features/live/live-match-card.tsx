import type { Fixture } from '@hunch/types';
import Link from 'next/link';
import { useState } from 'react';
import { Crest } from '@/components/crest';
import { MatchTimeline } from '@/features/match/match-timeline';
import { scoreLabel, statusLabel } from '@/features/fixtures/fixture-status';
import { cn } from '@/lib/cn';

type LiveMatchCardProps = { readonly fixture: Fixture };

const TeamBlock = ({ team }: { readonly team: Fixture['home'] }) => (
  <div className="flex min-w-0 flex-col items-center gap-2 text-center">
    <span className="grid size-16 place-items-center rounded-xl border border-line sm:size-20">
      <Crest
        teamName={team.name}
        colour={team.colour}
        logoUrl={team.logoUrl}
        className="size-12 sm:size-14"
      />
    </span>
    <span className="w-full truncate text-small font-semibold">{team.name}</span>
  </div>
);

/** One match as a card: crests either side of the score or kick-off time, then the status line. */
export const LiveMatchCard = ({ fixture }: LiveMatchCardProps) => {
  const isLive = fixture.status.kind === 'live';
  const score = scoreLabel(fixture);
  const [open, setOpen] = useState(false);
  const hasStarted = fixture.status.kind !== 'scheduled';

  return (
    <article className="relative flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 transition-colors focus-within:border-pick focus-within:ring-3 focus-within:ring-focus hover:border-pick">
      <div className="flex justify-between gap-2 text-caption text-mute">
        <span className={cn('font-bold whitespace-nowrap', isLive ? 'text-danger' : 'text-ink')}>
          {statusLabel(fixture)}
        </span>
        <span className="truncate">{fixture.league}</span>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
        <TeamBlock team={fixture.home} />
        <span className="px-1 font-hero text-3xl leading-none font-extrabold tracking-tight tabular-nums italic sm:text-4xl">
          {score ?? 'v'}
        </span>
        <TeamBlock team={fixture.away} />
      </div>

      {hasStarted ? (
        <>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="relative z-10 min-h-11 rounded-lg border border-line text-small font-medium hover:border-pick"
          >
            {open ? 'Hide who scored and cards' : 'Scorers, cards and subs'}
          </button>
          {open ? <MatchTimeline fixture={fixture} /> : null}
        </>
      ) : null}

      <Link
        href={`/match/${fixture.id}`}
        className="after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:outline-none"
      >
        <span className="sr-only">
          {fixture.home.name} against {fixture.away.name}, {statusLabel(fixture)}. Open match
        </span>
      </Link>
    </article>
  );
};
