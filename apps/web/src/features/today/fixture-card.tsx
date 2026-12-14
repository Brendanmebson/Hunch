import type { GroupCallSummary } from '@hunch/markets';
import type { Fixture } from '@hunch/types';
import { Lock } from 'lucide-react';
import Link from 'next/link';
import { memo } from 'react';
import { Crest } from '@/components/crest';
import { CallChips } from '@/features/calls/call-chips';
import { statusLabel } from '@/features/fixtures/fixture-status';
import { cn } from '@/lib/cn';
import { plural, toPercent } from '@/lib/format';

type FixtureCardProps = {
  readonly fixture: Fixture;
  readonly call: GroupCallSummary | undefined;
  readonly canSeeCall: boolean;
  readonly myPickCount: number;
  readonly isClosed: boolean;
  readonly callsLoading: boolean;
};

type TeamNameProps = { readonly team: Fixture['home'] };

const TeamName = ({ team }: TeamNameProps) => (
  <span className="flex min-w-0 items-center gap-2.5">
    <Crest
      teamName={team.name}
      logoUrl={team.logoUrl}
      colour={team.colour}
      className="size-7.5 text-micro lg:size-10 lg:text-caption"
    />
    <span className="min-w-0 break-words">{team.name}</span>
  </span>
);

/** One side's goals, in a scoreboard box on the right edge of the card. */
const Scoreboard = ({ goals }: { readonly goals: number }) => (
  <span className="grid min-w-9 place-items-center rounded-md bg-soft px-2 py-1 font-display text-title leading-none font-bold tabular-nums">
    {goals}
  </span>
);

/** One match on Today: kick-off, teams, the group's top four calls and how many people agree. */
export const FixtureCard = memo(
  ({ fixture, call, canSeeCall, myPickCount, isClosed, callsLoading }: FixtureCardProps) => {
    const href = `/match/${fixture.id}`;
    // Live and finished matches show their score on a scoreboard down the right; the top line stays the status.
    const scores = fixture.status.kind === 'scheduled' ? null : fixture.status.score;
    const showCalls = canSeeCall && call;
    // Finished matches already read as over; this marks the ones that still look open.
    const isViewOnly = isClosed && fixture.status.kind !== 'finished';
    const youLabel = myPickCount
      ? `You: ${plural(myPickCount, 'pick')}`
      : isViewOnly
        ? 'You didn’t pick'
        : isClosed
          ? 'Closed'
          : 'Not picked';

    return (
      <article
        className={cn(
          'relative flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 transition-colors focus-within:border-pick focus-within:ring-3 focus-within:ring-focus hover:border-pick',
          isViewOnly && 'border-dashed bg-soft/50 hover:border-mute',
        )}
      >
        <div className="flex justify-between gap-2 text-caption text-mute">
          <span className="flex items-center gap-2">
            <span
              className={cn(
                'font-bold whitespace-nowrap',
                fixture.status.kind === 'live' ? 'text-danger' : 'text-ink',
              )}
            >
              {statusLabel(fixture)}
            </span>
            {isViewOnly ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-micro font-semibold whitespace-nowrap text-surface">
                <Lock aria-hidden="true" className="size-3" />
                Picks closed
              </span>
            ) : null}
          </span>
          <span className="truncate">{fixture.league}</span>
        </div>

        <h3 className="grid gap-2 text-body font-semibold">
          <Link
            href={href}
            className="after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:outline-none"
          >
            <span
              className={cn(
                'grid items-center gap-x-3 gap-y-2',
                scores ? 'grid-cols-[minmax(0,1fr)_auto]' : 'grid-cols-1',
              )}
            >
              <TeamName team={fixture.home} />
              {scores ? <Scoreboard goals={scores[0]} /> : null}
              <TeamName team={fixture.away} />
              {scores ? <Scoreboard goals={scores[1]} /> : null}
            </span>
            <span className="sr-only">
              , {statusLabel(fixture)}. {isViewOnly ? 'Picks closed. View match' : 'Open match'}
            </span>
          </Link>
        </h3>

        {showCalls ? (
          <CallChips calls={call.topCalls} />
        ) : (
          <p className="rounded-md bg-soft px-2.5 py-1.5 text-small text-mute">
            {call
              ? 'Make your picks to see the group call'
              : callsLoading
                ? 'Loading the group call…'
                : 'The group call isn’t available right now.'}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 text-caption text-mute">
          {showCalls && call.topCalls.length ? (
            <>
              <span aria-hidden="true" className="h-2 w-16 shrink-0 overflow-hidden rounded-full bg-soft">
                <span className="block h-full bg-pick" style={{ width: `${toPercent(call.strength)}%` }} />
              </span>
              <span>{toPercent(call.strength)}% agree ·</span>
            </>
          ) : null}
          <span>{call ? plural(call.playerCount, 'player') : ''}</span>
          <span className={cn('ml-auto', myPickCount ? 'font-semibold text-pick' : '')}>{youLabel}</span>
        </div>
      </article>
    );
  },
);
FixtureCard.displayName = 'FixtureCard';
