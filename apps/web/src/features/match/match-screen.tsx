'use client';

import { isPickWindowOpen } from '@hunch/scoring';
import type { Fixture } from '@hunch/types';
import { ArrowLeft, Share2 } from 'lucide-react';
import Link from 'next/link';
import { Crest } from '@/components/crest';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { whatsAppShareUrl } from '@/features/groups/invite';
import { matchLink, matchMessage } from '@/features/share/share-links';
import { useGroupCall } from '@/features/calls/use-group-calls';
import { canSeeGroupCall } from '@/features/calls/visibility';
import { useDataSource } from '@/lib/data/data-source-context';
import { useFixtureQuery, useMyPicksQuery, useOutcomeQuery } from '@/lib/data/queries';
import { formatKickoff, formatMatchday } from '@/lib/format';
import { useNow } from '@/lib/use-now';
import { todayHref } from '@/features/today/today-query';
import { useActiveGroup } from '@/stores/active-group-store';
import { GoalList } from './goal-list';
import { MatchTimeline } from './match-timeline';
import { CallLines, MyPicksReview } from './call-review';
import { GroupCallPanel } from './group-call-panel';
import { MarketBoard } from './market-board';
import { MatchCentre, MatchReport } from './match-report';
import { StatsPanel } from './stats-panel';
import { YourPicksStatus } from './your-picks-status';

const ScoreCentre = ({ fixture }: { readonly fixture: Fixture }) => {
  const { status } = fixture;
  if (status.kind === 'scheduled') {
    return (
      <>
        {formatKickoff(fixture.kickoffAt)}
        <small className="block font-sans text-caption font-medium opacity-80">Kick-off WAT</small>
      </>
    );
  }
  return (
    <>
      {status.score[0]} – {status.score[1]}
      <small className="block font-sans text-caption font-medium opacity-80">
        {status.kind === 'finished' ? 'Full time' : `${status.minute}′ live`}
      </small>
    </>
  );
};

const MatchHeader = ({ fixture }: { readonly fixture: Fixture }) => (
  <section className="bg-pitch px-4 pt-5 pb-20 text-chalk sm:px-6 sm:pt-8">
    <div className="mx-auto max-w-[1320px]">
      <Link
        href={todayHref()}
        className="mb-5 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/40 px-4 text-small font-medium hover:bg-white/10"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to today
      </Link>
      <button
        type="button"
        onClick={() =>
          window.open(
            whatsAppShareUrl(
              matchMessage(fixture.home.name, fixture.away.name, matchLink(window.location.origin, fixture.id)),
            ),
            '_blank',
            'noopener',
          )
        }
        className="mb-5 ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/40 px-4 text-small font-medium hover:bg-white/10"
      >
        <Share2 aria-hidden="true" className="size-4" />
        Share
      </button>
      <h1 className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
        <span className="flex min-w-0 flex-col items-start gap-2 font-display text-[clamp(1rem,2.4vw,1.375rem)] font-bold sm:flex-row sm:items-center">
          <Crest
            teamName={fixture.home.name}
            logoUrl={fixture.home.logoUrl}
            colour={fixture.home.colour}
            className="size-12 text-caption sm:size-15 lg:size-20 lg:text-body"
          />
          <span className="break-words">{fixture.home.name}</span>
        </span>
        <span className="text-center font-display text-[clamp(1.875rem,6vw,2.875rem)] leading-none font-bold whitespace-nowrap tabular-nums">
          <span className="sr-only">versus, </span>
          <ScoreCentre fixture={fixture} />
        </span>
        <span className="flex min-w-0 flex-col items-end gap-2 text-right font-display text-[clamp(1rem,2.4vw,1.375rem)] font-bold sm:flex-row-reverse sm:items-center">
          <Crest
            teamName={fixture.away.name}
            logoUrl={fixture.away.logoUrl}
            colour={fixture.away.colour}
            className="size-12 text-caption sm:size-15 lg:size-20 lg:text-body"
          />
          <span className="break-words">{fixture.away.name}</span>
        </span>
      </h1>
      <GoalList fixture={fixture} />
      <p className="mt-3 text-center text-small opacity-85">
        {fixture.league} · {formatMatchday(fixture.kickoffAt)}
      </p>
    </div>
  </section>
);

const MatchEventsSection = ({ fixture }: { readonly fixture: Fixture }) => (
  <div className="mt-6">
    <h3 className="mb-1 font-display text-title font-bold">Goals, cards and changes</h3>
    <MatchTimeline fixture={fixture} />
  </div>
);

export const MatchScreen = ({ fixtureId }: { readonly fixtureId: string }) => {
  const dataSource = useDataSource();
  const group = useActiveGroup();
  const { data: fixture, isLoading } = useFixtureQuery(fixtureId);
  const { data: savedPicks } = useMyPicksQuery();
  const { data: outcome } = useOutcomeQuery(fixtureId, fixture?.status.kind === 'finished');
  const call = useGroupCall(group?.id, fixture);
  const now = useNow(dataSource.now);

  if (isLoading || !group || !savedPicks) {
    return <div className="h-72 animate-pulse bg-pitch" aria-busy="true" />;
  }
  if (!fixture) {
    return (
      <section className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6">
        <h1 className="font-hero text-page leading-none font-extrabold italic">Match not found</h1>
        <p className="mt-3 text-mute">
          This match isn’t on today’s list. It may have been moved or the link is wrong.
        </p>
        <Link
          href="/today"
          className="mt-4 inline-flex min-h-11 items-center font-semibold text-pick underline"
        >
          See today’s matches
        </Link>
      </section>
    );
  }

  const isLocked = !isPickWindowOpen(fixture, now);
  const canSeeCall = canSeeGroupCall(group, fixture, savedPicks[fixture.id], now);

  return (
    <>
      <MatchHeader fixture={fixture} />
      <div className="mx-auto max-w-[1320px] px-4 pb-24 sm:px-6">
        <div className="relative -mt-14 rounded-xl border border-line bg-surface p-4 shadow-card sm:p-5">
          <Tabs defaultValue="call">
            <TabsList aria-label="Match views">
              <TabsTrigger value="call">The group’s call</TabsTrigger>
              <TabsTrigger value="stats">
                {fixture.status.kind === 'live' ? 'Match centre' : fixture.status.kind === 'finished' ? 'Match report' : 'Stats'}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="call">
              {call ? (
                isLocked ? (
                  <CallLines
                    fixture={fixture}
                    group={group}
                    call={call}
                    canSee={canSeeCall}
                    outcome={outcome ?? null}
                  />
                ) : (
                  <GroupCallPanel fixture={fixture} group={group} call={call} canSee={canSeeCall} />
                )
              ) : (
                <div className="h-40 animate-pulse rounded-lg bg-soft" aria-busy="true" />
              )}
            </TabsContent>
            <TabsContent value="stats">
              {fixture.status.kind === 'live' ? (
                <>
                  <MatchCentre fixture={fixture} />
                  <MatchEventsSection fixture={fixture} />
                </>
              ) : fixture.status.kind === 'finished' ? (
                <>
                  <MatchReport fixture={fixture} outcome={outcome ?? null} />
                  <MatchEventsSection fixture={fixture} />
                </>
              ) : (
                <StatsPanel fixture={fixture} group={group} />
              )}
            </TabsContent>
          </Tabs>
        </div>

        <h2 className="mt-8 mb-3 font-display text-heading font-bold">Your picks</h2>
        <YourPicksStatus
          fixture={fixture}
          isLocked={isLocked}
          outcome={outcome ?? null}
          saved={savedPicks[fixture.id]}
        />
        {isLocked ? (
          <MyPicksReview fixture={fixture} saved={savedPicks[fixture.id]} outcome={outcome ?? null} />
        ) : (
          <MarketBoard
            fixture={fixture}
            savedPicks={savedPicks}
            isLocked={isLocked}
            outcome={outcome ?? null}
            call={call}
            canSeeCall={canSeeCall}
          />
        )}
      </div>
    </>
  );
};
