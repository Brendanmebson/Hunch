import type { GroupCallSummary } from '@hunch/markets';
import type { Fixture } from '@hunch/types';
import Link from 'next/link';
import { Crest } from '@/components/crest';
import { CallChips } from '@/features/calls/call-chips';
import { GoalsLadder } from '@/features/calls/goals-ladder';
import { formatKickoff, plural } from '@/lib/format';

type FeaturedCallProps = {
  readonly fixture: Fixture;
  readonly call: GroupCallSummary;
  readonly groupName: string;
};

/** The match the group agrees on most, drawn large in the hero. */
export const FeaturedCall = ({ fixture, call, groupName }: FeaturedCallProps) => (
  <article className="relative rounded-xl border-2 border-white/20 bg-pitch-night p-5 text-chalk transition-colors focus-within:border-referee hover:border-referee">
    <p className="mb-3 inline-block rounded-sm bg-referee px-2.5 py-0.5 text-caption font-bold text-referee-ink">
      Strongest call · {fixture.league} {formatKickoff(fixture.kickoffAt)}
    </p>
    <h2 className="font-semibold">
      <Link
        href={`/match/${fixture.id}`}
        className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 rounded-md after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-referee"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <Crest
            teamName={fixture.home.name}
            logoUrl={fixture.home.logoUrl}
            colour={fixture.home.colour}
            className="size-12 text-caption sm:size-14 lg:size-[4.5rem] lg:text-small"
          />
          <span className="min-w-0 break-words">{fixture.home.name}</span>
        </span>
        <span className="font-display text-heading">vs</span>
        <span className="flex min-w-0 flex-row-reverse items-center gap-2.5 text-right">
          <Crest
            teamName={fixture.away.name}
            logoUrl={fixture.away.logoUrl}
            colour={fixture.away.colour}
            className="size-12 text-caption sm:size-14 lg:size-[4.5rem] lg:text-small"
          />
          <span className="min-w-0 break-words">{fixture.away.name}</span>
        </span>
      </Link>
    </h2>
    <CallChips
      calls={call.topCalls}
      moreCount={call.calls.length - call.topCalls.length}
      moreHref={`/match/${fixture.id}`}
      tone="dark"
      className="my-4"
    />
    <GoalsLadder tallies={call.tallies} tone="dark" />
    <p className="mt-3 text-caption opacity-80">
      {plural(call.playerCount, 'player')} in {groupName} · {plural(call.calls.length, 'call')}
    </p>
  </article>
);
