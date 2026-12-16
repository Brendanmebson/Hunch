'use client';

import { Goal } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import { useGroupCalls } from '@/features/calls/use-group-calls';
import { LeagueLogo } from '@/components/crest';
import { cn } from '@/lib/cn';
import { leagueLogoFor } from '@/lib/football-logos';
import { isDemoMode } from '@/lib/config';
import { useDataSource } from '@/lib/data/data-source-context';
import { useFixturesQuery, useMyPicksQuery } from '@/lib/data/queries';
import { formatKickoff, formatMatchdays, plural, watDate } from '@/lib/format';
import { useHydrated } from '@/lib/use-hydrated';
import { useNow } from '@/lib/use-now';
import { useActiveGroup } from '@/stores/active-group-store';
import { FeaturedCall } from './featured-call';
import { FixtureCard } from './fixture-card';
import { TodayNudges } from './nudges';
import { ALL_LEAGUES, buildToday, leaguesOf, type TodaySort } from './today-model';
import { rememberTodayQuery } from './today-query';

const SORTS: readonly { readonly value: TodaySort; readonly label: string }[] = [
  { value: 'strong', label: 'Strongest calls' },
  { value: 'kickoff', label: 'Kick-off' },
];

const LeagueChipLogo = ({ league }: { readonly league: string }) => {
  const logo = leagueLogoFor(league);
  return logo ? <LeagueLogo src={logo} className="-ml-1.5 size-7" /> : null;
};

const chipClasses = (isOn: boolean) =>
  cn(
    'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-small font-medium transition-colors',
    isOn ? 'border-pick bg-pick text-pick-ink' : 'border-line bg-surface text-ink hover:border-pick',
  );

export const TodayScreen = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const league = searchParams.get('league') ?? ALL_LEAGUES;
  const sort: TodaySort = searchParams.get('sort') === 'kickoff' ? 'kickoff' : 'strong';

  const activeGroup = useActiveGroup();
  const { data: cachedFixtures } = useFixturesQuery();
  // The cache can be full before this part of the page has hydrated; the server's HTML had neither.
  const isHydrated = useHydrated();
  const group = isHydrated ? activeGroup : undefined;
  const fixtures = isHydrated ? cachedFixtures : undefined;
  const { data: myPicks } = useMyPicksQuery();
  const { byFixture: calls, isLoading: callsLoading } = useGroupCalls(group?.id, fixtures);
  const now = useNow(useDataSource().now);

  const today = useMemo(
    () =>
      fixtures && group && myPicks
        ? buildToday({ fixtures, calls, group, myPicks, league, sort, now })
        : undefined,
    [fixtures, calls, group, myPicks, league, sort, now],
  );

  const setParam = (key: string, value: string, fallback: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === fallback) params.delete(key);
    else params.set(key, value);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const query = searchParams.toString();
  useEffect(() => rememberTodayQuery(query), [query]);

  const firstKickoff = fixtures?.[0]?.kickoffAt;
  const lastKickoff = fixtures?.at(-1)?.kickoffAt;
  // Live-feed matchweeks share one deadline; seed matches have none and lock one by one.
  const deadline = fixtures?.find((fixture) => fixture.lockAt)?.lockAt;
  const isDeadlinePassed = Boolean(deadline && now.getTime() >= Date.parse(deadline));
  const isMatchweek = Boolean(firstKickoff && lastKickoff && watDate(firstKickoff) !== watDate(lastKickoff));

  return (
    <>
      <section className="bg-pitch bg-[linear-gradient(90deg,rgb(255_255_255/0.03)_50%,transparent_50%)] bg-[length:120px_100%] px-4 py-8 text-chalk sm:px-6 sm:py-11">
        <div className="mx-auto grid max-w-[1320px] items-center gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12">
          <div>
            <h1 className="font-hero text-page leading-none font-extrabold tracking-[-0.015em] italic">
              {isMatchweek ? 'This week’s calls' : 'Today’s calls'}
            </h1>
            <p className="mt-3 text-pretty opacity-85">
              {[
                firstKickoff && lastKickoff ? formatMatchdays(firstKickoff, lastKickoff) : null,
                group?.name,
                today ? plural(today.matchCount, 'match', 'matches') : null,
              ]
                .filter((part): part is string => Boolean(part))
                .map((part, index) => (
                  <span key={part}>
                    {index ? ' · ' : ''}
                    <span className="whitespace-nowrap">{part}</span>
                  </span>
                ))}
            </p>
            {deadline ? (
              <p className="mt-3 inline-block rounded-md bg-white/10 px-2.5 py-1.5 font-semibold">
                {isDeadlinePassed
                  ? 'Picks are closed for this matchweek'
                  : `Picks close ${formatKickoff(deadline)}`}
              </p>
            ) : null}
            <p className="mt-2 max-w-[46ch] opacity-85">
              {isDeadlinePassed
                ? 'You can still open any match to see what your people think will happen.'
                : 'Pick as many markets as you like on any match. No odds, no stakes: just what your people think will happen.'}
            </p>
            <Link
              href="/live"
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-white/10 px-4 font-semibold hover:bg-white/20"
            >
              <Goal aria-hidden="true" className="size-5" />
              Live matches
            </Link>
          </div>
          {today?.featured?.call && group ? (
            <FeaturedCall
              fixture={today.featured.fixture}
              call={today.featured.call}
              groupName={group.name}
            />
          ) : (
            <div className="rounded-xl border-2 border-white/20 bg-pitch-night p-5">
              {!today || callsLoading
                ? 'Loading the group’s calls…'
                : today.upcoming.every((entry) => entry.isClosed)
                  ? 'Picks are closed. Open a match to see what your group picked.'
                  : 'No calls yet. Open a match and make the first picks.'}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-4 pt-6 pb-24 sm:px-6 sm:pt-8">
        <TodayNudges fixtures={fixtures} myPicks={myPicks} now={now} />
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="League"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
          >
            {[ALL_LEAGUES, ...leaguesOf(fixtures ?? [])].map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={league === value}
                onClick={() => setParam('league', value, ALL_LEAGUES)}
                className={chipClasses(league === value)}
              >
                {value === ALL_LEAGUES ? null : <LeagueChipLogo league={value} />}
                {value === ALL_LEAGUES ? 'All football' : value}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Sort matches" className="flex gap-2 sm:ml-auto">
            {SORTS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={sort === option.value}
                onClick={() => setParam('sort', option.value, 'strong')}
                className={chipClasses(sort === option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {today ? (
          <>
            <h2 className="sr-only">Matches</h2>
            {today.upcoming.length ? (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-3.5">
                {today.upcoming.map((entry) => (
                  <FixtureCard key={entry.fixture.id} {...entry} callsLoading={callsLoading} />
                ))}
              </div>
            ) : (
              <p className="text-mute">
                No matches left today in this league.{' '}
                <Link href="/quiz" className="font-semibold text-ink underline underline-offset-2">
                  Try the daily quiz
                </Link>
              </p>
            )}
            {today.finished.length ? (
              <>
                <h2 className="mt-8 mb-3 font-display text-heading font-bold">Finished</h2>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-3.5">
                  {today.finished.map((entry) => (
                    <FixtureCard key={entry.fixture.id} {...entry} callsLoading={callsLoading} />
                  ))}
                </div>
              </>
            ) : null}
          </>
        ) : (
          <div
            className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-3.5"
            aria-busy="true"
          >
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="h-52 animate-pulse rounded-xl bg-surface" />
            ))}
          </div>
        )}
        {isDemoMode ? (
          <p className="mt-6 text-caption text-mute">
            Sample picks from other players and sample groups. Your own picks are saved in this browser.
          </p>
        ) : null}
      </section>
    </>
  );
};
