'use client';

import { PASS_MAX_TIER, type SeasonPassView } from '@hunch/scoring';
import { YOU, type PlayerProgress } from '@hunch/supabase';
import type { ChatMessage, Group, LeagueTable } from '@hunch/types';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Crest, LeagueLogo } from '@/components/crest';
import {
  CalledItIcon,
  DivisionBadge,
  HeadToHeadIcon,
  StreakIcon,
  ZoneMarker,
} from '@/components/progress-icons';
import { FormChips } from '@/features/leagues/leagues-screen';
import { DEFAULT_LEAGUE_ID, realLeagueById } from '@/features/leagues/real-leagues';
import { PlayerName } from '@/features/looks/player-name';
import { useGroupTable } from '@/features/table/use-table';
import { InviteActions } from '@/features/groups/invite-actions';
import { cn } from '@/lib/cn';
import {
  useFixturesQuery,
  useLeagueTableQuery,
  useMessagesQuery,
  useMyPicksQuery,
  useProgressQuery,
  useSeasonPassQuery,
} from '@/lib/data/queries';
import { useActiveGroup } from '@/stores/active-group-store';

/** Rows shown in a snippet before "see all". */
const SNIPPET_ROWS = 3;
const PLAIN_CREST = '#7b8a81';

type CardProps = {
  readonly href: string;
  readonly title: string;
  readonly icon?: ReactNode;
  readonly className?: string;
  readonly children: ReactNode;
};

/** A snippet of one section; the whole card opens it. */
const SnippetCard = ({ href, title, icon, className, children }: CardProps) => (
  <Link
    href={href}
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

const Quiet = ({ children }: { readonly children: ReactNode }) => (
  <span className="text-small text-mute">{children}</span>
);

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
            <PlayerName name={row.playerName} />
          </span>
          <span className="font-display font-bold tabular-nums">{row.points} pts</span>
        </span>
      ))}
    </span>
  );
};

// Your week: head-to-head, division, run -------------------------------------------

const HeadToHeadSnippet = ({ progress }: { readonly progress: PlayerProgress }) => {
  const { opponent, yourTotal, theirTotal } = progress.headToHead;
  if (!opponent) return <Quiet>No opponent this week. You’re back on next week.</Quiet>;
  return (
    <span className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
      <span className="truncate text-small font-semibold">You</span>
      <span className="font-display text-heading font-bold tabular-nums">
        {yourTotal}
        <span className="px-1 text-mute">–</span>
        {theirTotal}
      </span>
      <span className="truncate text-right text-small font-semibold">
        <PlayerName name={opponent} />
      </span>
    </span>
  );
};

const DivisionSnippet = ({ progress }: { readonly progress: PlayerProgress }) => {
  const { division } = progress;
  const you = division.rows.find((row) => row.playerName === YOU);
  return (
    <span className="flex items-center gap-3">
      <DivisionBadge tier={division.tier} className="h-10 w-8" />
      <span className="min-w-0">
        <span className="block font-semibold">{division.name}</span>
        {you ? (
          <span className="flex items-center gap-1.5 text-small text-mute">
            <ZoneMarker zone={you.zone} />
            {ordinal(you.rank)} of {division.rows.length} · {you.total} pts
          </span>
        ) : null}
      </span>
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

// Chat -----------------------------------------------------------------------------

/** One line of a message, for the chat snippet. */
const messagePreview = (message: ChatMessage): string => {
  switch (message.body.kind) {
    case 'text':
      return message.body.text;
    case 'sticker':
      return message.body.sticker;
    case 'gift':
      return `sent ${message.body.gift}`;
    case 'slip':
      return 'shared a Hunch Slip';
    default:
      return '';
  }
};

const ChatSnippet = ({ group }: { readonly group: Group }) => {
  const { data: messages } = useMessagesQuery(group.id);
  if (!messages) return <Placeholder lines={2} />;
  const latest = messages.slice(-2);
  if (!latest.length) return <Quiet>Nothing yet. Say hello.</Quiet>;
  return (
    <span className="grid gap-2 text-small">
      {latest.map((message) => (
        <span key={message.id} className="line-clamp-2 break-words">
          <b className="font-semibold">
            <PlayerName name={message.author} />
          </b>{' '}
          <span className="text-mute">{messagePreview(message)}</span>
        </span>
      ))}
    </span>
  );
};

// Real league ------------------------------------------------------------------------

const LeagueSnippet = ({ table }: { readonly table: LeagueTable }) => (
  <span className="grid gap-1.5 text-small">
    {table.rows.slice(0, 4).map((row) => (
      <span key={row.club} className="grid grid-cols-[1.25rem_minmax(0,1fr)_auto_auto] items-center gap-2">
        <span className="text-right text-mute tabular-nums">{row.position}</span>
        <span className="flex min-w-0 items-center gap-1.5">
          <Crest
            teamName={row.club}
            colour={PLAIN_CREST}
            {...(row.crestUrl ? { logoUrl: row.crestUrl } : {})}
            className="size-5 text-[0.45rem] lg:size-7 lg:text-[0.55rem]"
          />
          <span className="truncate">{row.club}</span>
        </span>
        <FormChips form={row.form.slice(-3)} className="hidden sm:inline-flex" />
        <span className="w-7 text-right font-display font-bold tabular-nums">{row.points}</span>
      </span>
    ))}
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
 * Global shows the same, minus chat (chat is for private groups).
 */
export const HomeScreen = () => {
  const group = useActiveGroup();
  const { data: progress } = useProgressQuery();
  const { data: pass } = useSeasonPassQuery();
  const league = realLeagueById(DEFAULT_LEAGUE_ID);
  const { data: leagueTable, isError: leagueFailed } = useLeagueTableQuery(DEFAULT_LEAGUE_ID);

  if (!group) return <div className="mx-auto mt-8 h-96 max-w-[1180px] animate-pulse rounded-xl bg-surface" />;
  const isPrivate = group.kind === 'private';

  return (
    <section className="mx-auto max-w-[1180px] px-4 pt-8 pb-24 sm:px-6">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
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

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <SnippetCard href="/today" title="Today">
          <TodaySnippet />
        </SnippetCard>

        <SnippetCard href="/shop#pass" title="Season pass">
          {pass ? <PassSnippet pass={pass} /> : <Placeholder lines={2} />}
        </SnippetCard>

        <SnippetCard href="/table" title={`${group.name} table`}>
          <TableSnippet group={group} />
        </SnippetCard>

        <SnippetCard href="/table" title="Head-to-head" icon={<HeadToHeadIcon className="size-6" />}>
          {progress ? <HeadToHeadSnippet progress={progress} /> : <Placeholder lines={2} />}
        </SnippetCard>

        <SnippetCard href="/table" title="Your division">
          {progress ? <DivisionSnippet progress={progress} /> : <Placeholder lines={2} />}
        </SnippetCard>

        <SnippetCard href="/table" title="Your run" icon={<StreakIcon className="size-6" />}>
          {progress ? <RunSnippet progress={progress} /> : <Placeholder lines={2} />}
        </SnippetCard>

        {isPrivate ? (
          <SnippetCard href="/chat" title="Chat">
            <ChatSnippet group={group} />
          </SnippetCard>
        ) : (
          <SnippetCard href="/groups" title="Chat">
            <Quiet>Chat lives in private groups. Start one with your friends.</Quiet>
          </SnippetCard>
        )}

        <SnippetCard
          href={`/leagues?league=${DEFAULT_LEAGUE_ID}`}
          title={league?.name ?? 'Leagues'}
          icon={league?.logo ? <LeagueLogo src={league.logo} className="size-6" /> : undefined}
          className="sm:col-span-2 lg:col-span-1"
        >
          {leagueTable ? (
            <LeagueSnippet table={leagueTable} />
          ) : leagueFailed ? (
            <Quiet>Real tables show once football data is switched on.</Quiet>
          ) : (
            <Placeholder lines={4} />
          )}
        </SnippetCard>
      </div>
    </section>
  );
};
