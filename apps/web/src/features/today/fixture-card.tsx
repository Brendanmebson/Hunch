import type { GroupCallSummary } from '@hunch/markets';
import type { Fixture } from '@hunch/types';
import Link from 'next/link';
import { memo } from 'react';
import { Crest } from '@/components/crest';
import { CallChips } from '@/features/calls/call-chips';
import { hasStarted, scoreLabel, statusLabel } from '@/features/fixtures/fixture-status';
import { cn } from '@/lib/cn';
import { plural, toPercent } from '@/lib/format';

type FixtureCardProps = {
  readonly fixture: Fixture;
  readonly call: GroupCallSummary | undefined;
  readonly canSeeCall: boolean;
  readonly myPickCount: number;
  readonly callsLoading: boolean;
};

/** One match on Today: kick-off, teams, the group's top three calls and how many people agree. */
export const FixtureCard = memo(
  ({ fixture, call, canSeeCall, myPickCount, callsLoading }: FixtureCardProps) => {
    const href = `/match/${fixture.id}`;
    const score = scoreLabel(fixture);
    const showCalls = canSeeCall && call;
    const youLabel = myPickCount
      ? `You: ${plural(myPickCount, 'pick')}`
      : hasStarted(fixture)
        ? 'Closed'
        : 'Not picked';

    return (
      <article className="relative flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 transition-colors focus-within:border-pick focus-within:ring-3 focus-within:ring-focus hover:border-pick">
        <div className="flex justify-between gap-2 text-caption text-mute">
          <span
            className={cn(
              'font-bold whitespace-nowrap',
              fixture.status.kind === 'live' ? 'text-danger' : 'text-ink',
            )}
          >
            {statusLabel(fixture)}
            {score ? ` · ${score}` : ''}
          </span>
          <span className="truncate">{fixture.league}</span>
        </div>

        <h3 className="grid gap-2 text-body font-semibold">
          <Link
            href={href}
            className="after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:outline-none"
          >
            <span className="flex items-center gap-2.5">
              <Crest
                teamName={fixture.home.name}
                logoUrl={fixture.home.logoUrl}
                colour={fixture.home.colour}
                className="size-7.5 text-micro lg:size-10 lg:text-caption"
              />
              <span className="min-w-0 break-words">{fixture.home.name}</span>
            </span>
            <span className="mt-2 flex items-center gap-2.5">
              <Crest
                teamName={fixture.away.name}
                logoUrl={fixture.away.logoUrl}
                colour={fixture.away.colour}
                className="size-7.5 text-micro lg:size-10 lg:text-caption"
              />
              <span className="min-w-0 break-words">{fixture.away.name}</span>
            </span>
            <span className="sr-only">, {statusLabel(fixture)}. Open match</span>
          </Link>
        </h3>

        {showCalls ? (
          <CallChips
            calls={call.topCalls}
            moreCount={call.calls.length - call.topCalls.length}
            moreHref={href}
          />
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
