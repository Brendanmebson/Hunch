'use client';

import { PASS_MAX_TIER, type Badge, type SeasonPassView } from '@hunch/scoring';
import { YOU, type PlayerProgress } from '@hunch/supabase';
import type { Fixture, Group } from '@hunch/types';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { LeaguesSnippet } from '@/features/leagues/leagues-screen';
import type { ReactNode } from 'react';
import { CheckInStreak } from '@/components/check-in-streak';
import { CoinIcon } from '@/components/coin-icon';
import { DivisionLadder } from '@/components/division-ladder';
import { CalledItIcon, HeadToHeadIcon, StreakIcon, ZoneMarker } from '@/components/progress-icons';
import { BadgeMedal } from '@/components/shop-art';
import { previewOf } from '@/features/chat/message-preview';
import { PlayerName } from '@/features/looks/player-name';
import { useGroupTable } from '@/features/table/use-table';
import { InviteActions } from '@/features/groups/invite-actions';
import { scoreLabel } from '@/features/fixtures/fixture-status';
import { useBadges } from '@/features/badges/use-badges';
import { coinCount } from '@/features/shop/shop-copy';
import { SeasonPredictions, useSeasonPrompt } from './season-predictions';
import { WeekRecap } from './week-recap';
import { GroupCrestBadge } from '@/components/group-crest';
import { cn } from '@/lib/cn';
import { plural } from '@/lib/format';
import {
  useCoinBalanceQuery,
  useHeadToHeadQuery,
  useFixturesQuery,
  useMessagesQuery,
  useMissionsQuery,
  useMyPicksQuery,
  useProgressQuery,
  useRewardsQuery,
  useSeasonPassQuery,
} from '@/lib/data/queries';
import { useActiveGroup } from '@/stores/active-group-store';
import { useStickerLanguage } from '@/features/stickers/language';

/** Rows shown in a snippet before "see all". */
const SNIPPET_ROWS = 3;
/** Finished matches shown on the recent results card. */
const RECENT_RESULTS = 3;
/** Earned badge medals shown on the badges card. */
const MEDALS_SHOWN = 6;

type CardProps = {
  readonly href: string;
  readonly title: string;
  /** Name the first-visit tour highlights this card by. */
  readonly tourId?: string;
  readonly icon?: ReactNode;
  readonly className?: string;
  readonly children: ReactNode;
};

/** A snippet of one section; the whole card opens it. */
const SnippetCard = ({ href, title, tourId, icon, className, children }: CardProps) => (
  <Link
    href={href}
    data-tour={tourId}
    className={cn(
      'group flex flex-col rounded-xl border border-line bg-surface p-4 transition-[border-color,box-shadow] hover:border-ink/25 hover:shadow-card',
      className,
    )}
  >
    <span className="flex items-center gap-2">
      {icon}
      <span className="font-display text-title font-bold">{title}</span>
      <ChevronRight
        aria-hidden="true"
        className="ml-auto size-4 text-mute transition-transform group-hover:translate-x-0.5"
      />
    </span>
    <span className="mt-3 flex flex-1 flex-col">{children}</span>
  </Link>
);

const Placeholder = ({ lines = 3 }: { readonly lines?: number }) => (
  <span className="grid gap-2" aria-hidden="true">
    {Array.from({ length: lines }, (_, index) => (
      <span key={index} className="h-4 animate-pulse rounded bg-soft" />
    ))}
  </span>
);

const MissionsSnippet = () => {
  const { data: missions } = useMissionsQuery();
  if (!missions) return <Placeholder lines={2} />;
  const daily = missions.filter((mission) => mission.kind === 'daily');
  const done = daily.filter((mission) => mission.status !== 'in_progress').length;
  const ready = missions.filter((mission) => mission.status === 'available').length;
  return (
    <span className="grid gap-1 text-small">
      <span className="font-display text-heading font-bold">
        {done} of {daily.length} done today
      </span>
      <span className="text-mute">
        {ready ? `${plural(ready, 'reward')} ready to claim.` : 'Side quests, penalties and keepy-ups.'}
      </span>
    </span>
  );
};

const Quiet = ({ children }: { readonly children: ReactNode }) => (
  <span className="text-small text-mute">{children}</span>
);

// Daily check-in and coins -----------------------------------------------------------

const CheckInSnippet = ({
  streakDays,
  checkedInToday,
}: {
  readonly streakDays: number;
  readonly checkedInToday: boolean;
}) => (
  <CheckInStreak
    streakDays={streakDays}
    checkedInToday={checkedInToday}
    className="border-0 bg-transparent p-0"
  />
);

const CoinsSnippet = ({ balance }: { readonly balance: number }) => (
  <span className="grid gap-2">
    <span className="flex items-center gap-2">
      <CoinIcon className="size-7" />
      <span className="font-display text-[2rem] leading-none font-bold tabular-nums">
        {coinCount.format(balance)}
      </span>
    </span>
    <span className="text-small text-mute">Spend them on looks, stickers and gifts.</span>
  </span>
);

const BadgesSnippet = ({ badges }: { readonly badges: readonly Badge[] }) => {
  const earned = badges.filter((badge) => badge.isEarned);
  return (
    <span className="grid gap-2">
      <span className="font-display text-heading font-bold tabular-nums">
        {earned.length}
        <span className="font-sans text-small font-medium text-mute"> of {badges.length} earned</span>
      </span>
      {earned.length ? (
        <span className="flex flex-wrap gap-1.5">
          {earned.slice(0, MEDALS_SHOWN).map((badge) => (
            <BadgeMedal key={badge.id} badgeId={badge.id} isEarned className="size-9" />
          ))}
        </span>
      ) : (
        <Quiet>Your first badge is one saved slip away.</Quiet>
      )}
    </span>
  );
};

// Season pass -------------------------------------------------------------------

const PassSnippet = ({ pass }: { readonly pass: SeasonPassView }) => {
  const percent =
    pass.xpIntoTier === null || pass.xpForTier === null ? 100 : (pass.xpIntoTier / pass.xpForTier) * 100;
  return (
    <>
      <span className="flex items-baseline justify-between gap-2">
        <span className="font-display text-heading font-bold">
          Tier {pass.tier}
          <span className="font-sans text-small font-medium text-mute"> of {PASS_MAX_TIER}</span>
        </span>
        {pass.readyCount > 0 ? (
          <span className="rounded-full bg-referee px-2.5 py-0.5 text-caption font-bold text-referee-ink">
            {pass.readyCount} to claim
          </span>
        ) : null}
      </span>
      <span className="mt-2 block h-2 overflow-hidden rounded-full bg-soft" aria-hidden="true">
        <span
          className="block h-full origin-left rounded-full bg-pitch"
          style={{ transform: `scaleX(${percent / 100})` }}
        />
      </span>
      <span className="mt-2 text-small text-mute">
        {pass.xpIntoTier === null || pass.xpForTier === null
          ? 'Pass complete. Claim anything left in the shop.'
          : `${pass.xpForTier - pass.xpIntoTier} XP to tier ${pass.tier + 1}. Pick matches to earn it.`}
      </span>
    </>
  );
};

// Group table ------------------------------------------------------------------

const TableSnippet = ({ group }: { readonly group: Group }) => {
  const state = useGroupTable(group);
  if (state.status !== 'ready') return <Placeholder />;
  const { rows } = state.table;
  const top = rows.slice(0, SNIPPET_ROWS);
  const you = rows.find((row) => row.playerName === YOU);
  const shown = you && !top.includes(you) ? [...top, you] : top;
  if (!rows.some((row) => row.picks > 0))
    return <Quiet>No results yet today. The table fills at full time.</Quiet>;
  return (
    <span className="grid gap-1.5 text-small">
      {shown.map((row) => (
        <span
          key={row.playerName}
          className={cn(
            'grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-2',
            row.playerName === YOU && 'font-bold',
          )}
        >
          <span className="text-right text-mute tabular-nums">{row.rank}</span>
          <span className="truncate">
            <PlayerName name={row.playerName} picture />
          </span>
          <span className="font-display font-bold tabular-nums">{row.points} pts</span>
        </span>
      ))}
    </span>
  );
};

// Your week: head-to-head, division, run -------------------------------------------

const HeadToHeadSnippet = ({ groupId }: { readonly groupId: string }) => {
  const { data, isError } = useHeadToHeadQuery(groupId);
  if (isError) return <Quiet>Couldn’t load your match.</Quiet>;
  if (!data) return <Placeholder lines={2} />;
  const { opponent, yourTotal, theirTotal } = data.thisWeek;
  if (!opponent) return <Quiet>No opponent this week. You’re back on next week.</Quiet>;
  return (
    <span className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
      <span className="truncate text-small font-semibold">
        <PlayerName name={YOU} picture />
      </span>
      <span className="font-display text-heading font-bold tabular-nums">
        {yourTotal}
        <span className="px-1 text-mute">–</span>
        {theirTotal}
      </span>
      <span className="truncate text-right text-small font-semibold">
        <PlayerName name={opponent} picture />
      </span>
    </span>
  );
};

const DivisionSnippet = ({ progress }: { readonly progress: PlayerProgress }) => {
  const { division } = progress;
  const you = division.rows.find((row) => row.playerName === YOU);
  return (
    <span className="grid gap-3">
      <span className="min-w-0">
        <span className="block font-semibold">{division.name}</span>
        {you ? (
          <span className="flex items-center gap-1.5 text-small text-mute">
            <ZoneMarker zone={you.zone} />
            {ordinal(you.rank)} of {division.rows.length} · {you.total} pts
          </span>
        ) : null}
      </span>
      <DivisionLadder tier={division.tier} />
    </span>
  );
};

const SUFFIXES: Readonly<Record<number, string>> = { 1: 'st', 2: 'nd', 3: 'rd' };

/** 1st, 2nd, 3rd, 4th … 11th, 12th, 13th … 21st. */
const ordinal = (rank: number): string => {
  const tens = rank % 100;
  if (tens >= 11 && tens <= 13) return `${rank}th`;
  return `${rank}${SUFFIXES[rank % 10] ?? 'th'}`;
};

const RunSnippet = ({ progress }: { readonly progress: PlayerProgress }) => (
  <span className="flex items-end gap-5">
    <span>
      <span className="block font-display text-[2rem] leading-none font-bold tabular-nums">
        {progress.streak.current}
      </span>
      <span className="text-caption text-mute">right in a row</span>
    </span>
    <span>
      <span className="flex items-center gap-1 font-display text-[2rem] leading-none font-bold tabular-nums">
        {progress.calledIt.length}
        <CalledItIcon className="size-5" />
      </span>
      <span className="text-caption text-mute">called this week</span>
    </span>
  </span>
);

// Results and slips ---------------------------------------------------------------

const RecentResultsSnippet = () => {
  const { data: fixtures } = useFixturesQuery();
  if (!fixtures) return <Placeholder lines={3} />;
  const finished = fixtures
    .filter((fixture) => fixture.status.kind === 'finished')
    .sort((a, b) => b.kickoffAt.localeCompare(a.kickoffAt))
    .slice(0, RECENT_RESULTS);
  if (!finished.length) return <Quiet>No full-time scores yet. They land as matches finish.</Quiet>;
  return (
    <span className="grid gap-2 text-small">
      {finished.map((fixture: Fixture) => (
        <span
          key={fixture.id}
          className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2"
        >
          <span className="truncate text-right">{fixture.home.name}</span>
          <span className="font-display font-bold tabular-nums">{scoreLabel(fixture)}</span>
          <span className="truncate">{fixture.away.name}</span>
        </span>
      ))}
    </span>
  );
};

const SlipsSnippet = () => {
  const { data: myPicks } = useMyPicksQuery();
  if (!myPicks) return <Placeholder lines={2} />;
  const picked = Object.values(myPicks).filter((picks) => Object.keys(picks).length).length;
  return (
    <span className="grid gap-1 text-small">
      <span>
        <b className="font-display text-heading tabular-nums">{picked}</b>{' '}
        {picked === 1 ? 'match picked' : 'matches picked'}
      </span>
      <span className="text-mute">Your saved picks and the ones still to play.</span>
    </span>
  );
};

// Chat -----------------------------------------------------------------------------

const ChatSnippet = ({ group }: { readonly group: Group }) => {
  const { data: messages } = useMessagesQuery(group.id);
  const language = useStickerLanguage();
  if (!messages) return <Placeholder lines={2} />;
  const latest = messages.slice(-2);
  if (!latest.length) return <Quiet>Nothing yet. Say hello.</Quiet>;
  return (
    <span className="grid gap-2 text-small">
      {latest.map((message) => (
        <span key={message.id} className="line-clamp-2 break-words">
          <b className="font-semibold">
            <PlayerName name={message.author} picture />
          </b>{' '}
          <span className="text-mute">{previewOf(message.body, language)}</span>
        </span>
      ))}
    </span>
  );
};

// Season predictions, once they're no longer at the top ----------------------------------

const SeasonSnippet = ({ season }: { readonly season: NonNullable<ReturnType<typeof useSeasonPrompt>> }) => (
  <span className="grid gap-1 text-small">
    <span className="font-display text-heading font-bold">
      {season.status.isClosed ? 'Predictions are in' : `${plural(season.status.daysLeft, 'day')} left`}
    </span>
    <span className="text-mute">
      {season.status.isClosed
        ? 'See what your group called.'
        : `${season.predicted} of ${plural(season.leagueCount, 'league')} predicted. Worth up to ${season.maxPoints.toLocaleString('en-GB')} points.`}
    </span>
  </span>
);

// Today ---------------------------------------------------------------------------------

const TodaySnippet = () => {
  const { data: fixtures } = useFixturesQuery();
  const { data: myPicks } = useMyPicksQuery();
  if (!fixtures || !myPicks) return <Placeholder lines={2} />;
  const open = fixtures.filter((fixture) => fixture.status.kind === 'scheduled');
  const picked = open.filter((fixture) => Object.keys(myPicks[fixture.id] ?? {}).length).length;
  const live = fixtures.filter((fixture) => fixture.status.kind === 'live').length;
  return (
    <span className="grid gap-1 text-small">
      <span>
        <b className="font-display text-heading tabular-nums">{open.length}</b>{' '}
        {open.length === 1 ? 'match' : 'matches'} still open
        {live ? ` · ${live} live` : ''}
      </span>
      <span className="text-mute">
        {open.length
          ? `You’ve picked ${picked} of ${open.length}.`
          : 'All of today’s matches have kicked off.'}
      </span>
    </span>
  );
};

/**
 * Everything about the group you're in, one card per section: tap a card to open it.
 * Global has the same cards, with its own chat.
 */
export const HomeScreen = () => {
  const group = useActiveGroup();
  const { data: progress } = useProgressQuery();
  const { data: pass } = useSeasonPassQuery();
  const { data: rewards } = useRewardsQuery();
  const { data: balance } = useCoinBalanceQuery();
  const badges = useBadges();
  const season = useSeasonPrompt();

  if (!group) return <div className="mx-auto mt-8 h-96 max-w-[1320px] animate-pulse rounded-xl bg-surface" />;
  const isPrivate = group.kind === 'private';

  return (
    <section className="mx-auto max-w-[1320px] px-4 pt-8 pb-24 sm:px-6">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          {isPrivate ? <GroupCrestBadge groupId={group.id} className="mb-2 size-14" /> : null}
          <h1 className="font-hero text-page leading-none font-extrabold tracking-[-0.015em] break-words italic">
            {group.name}
          </h1>
          <p className="mt-2 text-mute">
            {isPrivate ? `Private group · ${group.memberNames.length + 1} members` : 'Everyone on Hunch'}
          </p>
          {isPrivate ? <InviteActions group={group} /> : null}
        </div>
        <Link
          href="/groups"
          className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-small font-semibold hover:border-ink/30"
        >
          Manage groups
        </Link>
      </header>

      {isPrivate ? <WeekRecap group={group} /> : null}

      {season?.isUpFront ? (
        <div data-tour="season">
          <SeasonPredictions groupId={group.id} />
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <SnippetCard href="/today" tourId="today" title="Today">
          <TodaySnippet />
        </SnippetCard>

        <SnippetCard href="/missions" tourId="missions" title="Missions and games">
          <MissionsSnippet />
        </SnippetCard>

        <SnippetCard href="/shop" tourId="check-in" title="Daily check-in">
          {rewards ? (
            <CheckInSnippet streakDays={rewards.streakDays} checkedInToday={rewards.checkedInToday} />
          ) : (
            <Placeholder lines={2} />
          )}
        </SnippetCard>

        <SnippetCard href="/shop" tourId="coins" title="Coins">
          {balance !== undefined ? <CoinsSnippet balance={balance} /> : <Placeholder lines={2} />}
        </SnippetCard>

        <SnippetCard href="/shop" tourId="badges" title="Badges" icon={<StreakIcon className="size-6" />}>
          {badges ? <BadgesSnippet badges={badges} /> : <Placeholder lines={2} />}
        </SnippetCard>

        <SnippetCard href="/shop#pass" tourId="pass" title="Season pass">
          {pass ? <PassSnippet pass={pass} /> : <Placeholder lines={2} />}
        </SnippetCard>

        <SnippetCard href="/table" tourId="group-table" title={`${group.name} table`}>
          <TableSnippet group={group} />
        </SnippetCard>

        <SnippetCard
          href="/table#head-to-head"
          tourId="head-to-head"
          title="Head-to-head"
          icon={<HeadToHeadIcon className="size-6" />}
        >
          <HeadToHeadSnippet groupId={group.id} />
        </SnippetCard>

        <SnippetCard href="/table" tourId="division" title="Your division">
          {progress ? <DivisionSnippet progress={progress} /> : <Placeholder lines={2} />}
        </SnippetCard>

        <SnippetCard href="/table" tourId="run" title="Your run" icon={<StreakIcon className="size-6" />}>
          {progress ? <RunSnippet progress={progress} /> : <Placeholder lines={2} />}
        </SnippetCard>

        <SnippetCard href="/today" title="Recent results">
          <RecentResultsSnippet />
        </SnippetCard>

        <SnippetCard href="/quiz" tourId="quiz" title="Daily quiz">
          <span className="grid gap-1 text-small">
            <span className="font-display text-heading font-bold">5 questions</span>
            <span className="text-mute">Something to argue about when nothing is on.</span>
          </span>
        </SnippetCard>

        <SnippetCard href="/leagues" title="Leagues & Cups">
          <LeaguesSnippet />
        </SnippetCard>

        <SnippetCard href="/slips" title="Hunch Slips">
          <SlipsSnippet />
        </SnippetCard>

        <SnippetCard href="/chat" title={isPrivate ? 'Chat' : 'Global chat'}>
          <ChatSnippet group={group} />
        </SnippetCard>

        {season && !season.isUpFront ? (
          <SnippetCard href="/season" tourId="season" title="Season predictions">
            <SeasonSnippet season={season} />
          </SnippetCard>
        ) : null}
      </div>

    </section>
  );
};
