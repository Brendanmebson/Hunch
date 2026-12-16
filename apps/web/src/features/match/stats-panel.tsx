'use client';

import { STATS_PACK_PRICE } from '@hunch/scoring';
import type { DeepStats, Fixture, FixtureStats, FormMatch, Group } from '@hunch/types';
import Link from 'next/link';
import { Fragment } from 'react';
import { toast } from 'sonner';
import { CoinIcon } from '@/components/coin-icon';
import { Crest } from '@/components/crest';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import {
  useCoinBalanceQuery,
  useDeepStatsQuery,
  useEntitlementsQuery,
  useFixtureStatsQuery,
  useUnlockDeepStatsMutation,
} from '@/lib/data/queries';

const RESULT_COLOURS: Record<FormMatch['result'], string> = { W: 'bg-win', D: 'bg-draw', L: 'bg-danger' };
const RESULT_NAMES: Record<FormMatch['result'], string> = { W: 'Won', D: 'Drew', L: 'Lost' };

const average = (values: readonly number[]): string =>
  (values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1);

const Fact = ({ value, label }: { readonly value: string; readonly label: string }) => (
  <div className="rounded-lg bg-soft px-2.5 py-2">
    <b className="block font-display text-heading leading-tight">{value}</b>
    <span className="text-caption text-mute">{label}</span>
  </div>
);

const FormBadge = ({
  result,
  small = false,
}: {
  readonly result: FormMatch['result'];
  readonly small?: boolean;
}) => (
  <span
    title={RESULT_NAMES[result]}
    className={cn(
      'grid shrink-0 place-items-center rounded-sm font-display font-bold text-white',
      small ? 'size-6 text-caption' : 'size-7.5 text-body',
      RESULT_COLOURS[result],
    )}
  >
    {result}
    <span className="sr-only"> ({RESULT_NAMES[result]})</span>
  </span>
);

const FormColumn = ({ club, form }: { readonly club: string; readonly form: readonly FormMatch[] }) => (
  <section>
    <h3 className="font-display text-title font-bold">{club}: last 5</h3>
    <div className="my-2 flex gap-1">
      {form.map((match, index) => (
        <FormBadge key={index} result={match.result} />
      ))}
    </div>
    <ul>
      {form.map((match, index) => (
        <li
          key={index}
          className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-t border-line py-1.5 text-small"
        >
          <FormBadge result={match.result} small />
          <span className="break-words">
            {match.isHome ? 'vs' : 'at'} {match.opponent} <span className="text-mute">· {match.date}</span>
          </span>
          <span className="font-bold whitespace-nowrap tabular-nums">
            {match.goalsFor}–{match.goalsAgainst}
          </span>
        </li>
      ))}
    </ul>
    <div className="mt-2.5 grid grid-cols-[repeat(auto-fit,minmax(7em,1fr))] gap-2">
      <Fact value={average(form.map((match) => match.goalsFor))} label="scored a game" />
      <Fact value={average(form.map((match) => match.goalsAgainst))} label="conceded a game" />
      <Fact value={`${form.filter((match) => match.goalsFor && match.goalsAgainst).length}/5`} label="GG" />
      <Fact
        value={`${form.filter((match) => match.goalsFor + match.goalsAgainst > 2).length}/5`}
        label="over 2.5"
      />
    </div>
  </section>
);

const HeadToHead = ({ fixture, stats }: { readonly fixture: Fixture; readonly stats: FixtureStats }) => {
  const meetings = stats.headToHead;
  const winsFor = (club: string) =>
    meetings.filter(
      (meeting) =>
        (meeting.home === club && meeting.homeGoals > meeting.awayGoals) ||
        (meeting.away === club && meeting.awayGoals > meeting.homeGoals),
    ).length;
  const homeWins = winsFor(fixture.home.name);
  const awayWins = winsFor(fixture.away.name);
  const totalGoals = meetings.reduce((sum, meeting) => sum + meeting.homeGoals + meeting.awayGoals, 0);
  return (
    <section>
      <h3 className="font-display text-title font-bold">Head to head</h3>
      <p className="my-1.5 text-caption text-mute">
        {fixture.home.name} {homeWins} · Draws {meetings.length - homeWins - awayWins} · {fixture.away.name}{' '}
        {awayWins}
      </p>
      <ul>
        {meetings.map((meeting) => (
          <li
            key={meeting.date}
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-2 border-t border-line py-1.5 text-small"
          >
            <span className="whitespace-nowrap text-mute">{meeting.date}</span>
            <span className="break-words">
              {meeting.home} v {meeting.away}
            </span>
            <span className="font-bold tabular-nums">
              {meeting.homeGoals}–{meeting.awayGoals}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-2.5 grid grid-cols-[repeat(auto-fit,minmax(7em,1fr))] gap-2">
        <Fact value={(totalGoals / meetings.length).toFixed(1)} label="goals a meeting" />
        <Fact
          value={`${meetings.filter((meeting) => meeting.homeGoals && meeting.awayGoals).length}/5`}
          label="GG"
        />
        <Fact
          value={`${meetings.filter((meeting) => meeting.homeGoals + meeting.awayGoals > 2).length}/5`}
          label="over 2.5"
        />
      </div>
    </section>
  );
};

const LeagueTable = ({ fixture, stats }: { readonly fixture: Fixture; readonly stats: FixtureStats }) => {
  if (!stats.table) {
    return (
      <section>
        <h3 className="font-display text-title font-bold">{fixture.league}</h3>
        <p className="mt-1.5 text-caption text-mute">Cup tie, so no league table here.</p>
      </section>
    );
  }
  const { rows, leagueSize } = stats.table;
  const gap = (key: string) => (
    <tr key={key}>
      <td colSpan={8} className="py-0.5 text-center text-mute" aria-label="Clubs not shown">
        ···
      </td>
    </tr>
  );
  return (
    <section>
      <h3 className="font-display text-title font-bold">{fixture.league} table</h3>
      <div className="mt-1.5 overflow-x-auto">
        <table className="w-full border-collapse text-small">
          <thead>
            <tr className="text-caption text-mute [&>th]:border-b [&>th]:border-line [&>th]:px-2 [&>th]:py-2 [&>th]:font-semibold">
              <th className="text-right">Pos</th>
              <th className="text-left">Club</th>
              {['P', 'W', 'D', 'L', 'GD', 'Pts'].map((heading) => (
                <th key={heading} className="text-right">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const previous = index ? (rows[index - 1]?.position ?? 0) : 0;
              const isPlaying = row.club === fixture.home.name || row.club === fixture.away.name;
              return (
                <Fragment key={row.club}>
                  {row.position - previous > 1 ? gap(`gap-${row.club}`) : null}
                  <tr
                    className={cn(
                      '[&>td]:border-b [&>td]:border-line [&>td]:px-2 [&>td]:py-2',
                      isPlaying && 'bg-referee/30 font-bold',
                    )}
                  >
                    <td className="text-right tabular-nums">{row.position}</td>
                    <td className="break-words">
                      <span className="flex items-center gap-2">
                        <Crest teamName={row.club} colour="#334155" className="size-6 text-micro" />
                        {row.club}
                      </span>
                    </td>
                    {[row.played, row.won, row.drawn, row.lost].map((value, column) => (
                      <td key={column} className="text-right tabular-nums">
                        {value}
                      </td>
                    ))}
                    <td className="text-right tabular-nums">
                      {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                    </td>
                    <td className="text-right tabular-nums">{row.points}</td>
                  </tr>
                </Fragment>
              );
            })}
            {(rows.at(-1)?.position ?? 0) < leagueSize ? gap('gap-end') : null}
          </tbody>
        </table>
      </div>
    </section>
  );
};

const DeepStatsGrid = ({
  fixture,
  group,
  stats,
}: {
  readonly fixture: Fixture;
  readonly group: Group;
  readonly stats: DeepStats;
}) => (
  <div className="mt-2.5 grid grid-cols-[repeat(auto-fit,minmax(9em,1fr))] gap-2 [&>div]:bg-referee/15">
    <Fact
      value={`${stats.cornersPerGame[0].toFixed(1)} / ${stats.cornersPerGame[1].toFixed(1)}`}
      label={`corners a game, ${fixture.home.name} / ${fixture.away.name}`}
    />
    <Fact
      value={`${stats.cardsPerGame[0].toFixed(1)} / ${stats.cardsPerGame[1].toFixed(1)}`}
      label="cards a game"
    />
    <Fact
      value={`${stats.averageFirstGoalMinute[0]}′ / ${stats.averageFirstGoalMinute[1]}′`}
      label="average first goal"
    />
    <Fact value={`${stats.groupCallsRight}/10`} label={`${group.name} calls right on these clubs`} />
    <Fact value={`${stats.yourHitRate}%`} label={`your hit rate in ${fixture.league}`} />
    <Fact
      value={`${stats.over25InLast10[0]}/10 · ${stats.over25InLast10[1]}/10`}
      label="over 2.5 in last 10 each"
    />
  </div>
);

const DeepStatsSection = ({ fixture, group }: { readonly fixture: Fixture; readonly group: Group }) => {
  const { data: entitlements } = useEntitlementsQuery();
  const { data: balance } = useCoinBalanceQuery();
  const unlocked = Boolean(
    entitlements && (entitlements.isPro || entitlements.deepStatsFixtureIds.includes(fixture.id)),
  );
  const { data: deepStats } = useDeepStatsQuery(fixture.id, group.id, unlocked);
  const unlock = useUnlockDeepStatsMutation();
  const statsPacks = entitlements?.statsPacks ?? 0;

  const onUnlock = () =>
    unlock.mutate(fixture.id, {
      onSuccess: () => toast.success(statsPacks ? 'Stats pack used' : 'Deep stats unlocked for this match'),
      onError: () => toast.error('Couldn’t unlock deep stats. You may not have enough coins.'),
    });

  return (
    <section className="mt-6 border-t border-line pt-4">
      <h3 className="font-display text-title font-bold">
        Deep stats
        {entitlements?.isPro ? (
          <span className="ml-1.5 rounded-sm bg-referee px-1.5 align-middle font-sans text-micro text-referee-ink">
            PRO
          </span>
        ) : null}
      </h3>
      {unlocked && deepStats ? (
        <DeepStatsGrid fixture={fixture} group={group} stats={deepStats} />
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-3 rounded-lg bg-soft p-3.5">
          <p className="min-w-60 flex-1 text-small">
            Corners, cards and first-goal timing for both teams, how {group.name} has called these clubs
            before, and your own hit rate in {fixture.league}.
          </p>
          <Button
            onClick={onUnlock}
            disabled={unlock.isPending || (!statsPacks && (balance ?? 0) < STATS_PACK_PRICE)}
          >
            {statsPacks ? (
              `Use a stats pack (${statsPacks} left)`
            ) : (
              <>
                <CoinIcon className="size-5" />
                {STATS_PACK_PRICE} stats pack
              </>
            )}
          </Button>
          <Button asChild variant="ghost">
            <Link href="/shop">Get Pro</Link>
          </Button>
        </div>
      )}
    </section>
  );
};

export const StatsPanel = ({ fixture, group }: { readonly fixture: Fixture; readonly group: Group }) => {
  const { data: stats, isPending } = useFixtureStatsQuery(fixture.id, true);
  if (isPending) return <div className="h-64 animate-pulse rounded-lg bg-soft" aria-busy="true" />;
  if (!stats) {
    return (
      <>
        <p className="rounded-lg bg-soft px-3.5 py-3 text-small text-mute">
          Form, head to head and the table aren’t available for this match yet.
        </p>
        <DeepStatsSection fixture={fixture} group={group} />
      </>
    );
  }
  return (
    <>
      <div className="grid gap-3.5 md:grid-cols-2">
        <FormColumn club={fixture.home.name} form={stats.homeForm} />
        <FormColumn club={fixture.away.name} form={stats.awayForm} />
      </div>
      <div className="mt-6 grid gap-3.5 md:grid-cols-2">
        <HeadToHead fixture={fixture} stats={stats} />
        <LeagueTable fixture={fixture} stats={stats} />
      </div>
      <DeepStatsSection fixture={fixture} group={group} />
      <p className="mt-6 text-caption text-mute">
        Sample stats. The live version pulls form, head to head and tables from the fixtures feed.
      </p>
    </>
  );
};
