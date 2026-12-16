'use client';

import type { FormResult, LeagueNumbers, LeagueTable, LeagueTableRow } from '@hunch/types';
import { useState } from 'react';
import { Crest, LeagueLogo } from '@/components/crest';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { leagueLogoFor } from '@/lib/football-logos';
import { useLeagueTableQuery } from '@/lib/data/queries';
import { PageHeader } from '@/components/page-header';
import { COMPETITION_GROUPS, cupStageLabel, type Cup } from './competitions';
import { CupCard } from './cup-card';
import { useCupView } from './use-cup-view';
import { realLeagueById } from './real-leagues';

const FORM_WORDS: Readonly<Record<FormResult, string>> = { W: 'won', D: 'drew', L: 'lost' };
const FORM_STYLES: Readonly<Record<FormResult, string>> = {
  W: 'bg-win text-white',
  D: 'bg-draw text-white',
  L: 'bg-danger text-white',
};
/** A neutral crest colour for clubs without a crest file. */
const PLAIN_CREST = '#7b8a81';

const percent = (share: number) => `${Math.round(share * 100)}%`;

/** Last five results as W/D/L chips, oldest first, newest on the right. */
export const FormChips = ({
  form,
  className,
}: {
  readonly form: readonly FormResult[];
  readonly className?: string;
}) =>
  form.length ? (
    <span className={cn('inline-flex gap-0.5', className)}>
      <span className="sr-only">
        Last {form.length}, oldest first: {form.map((result) => FORM_WORDS[result]).join(', ')}
      </span>
      {form.map((result, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={cn(
            'grid size-5 place-items-center rounded-[5px] font-display text-[0.6875rem] font-bold',
            FORM_STYLES[result],
            index === form.length - 1 && 'ring-2 ring-ink/15',
          )}
        >
          {result}
        </span>
      ))}
    </span>
  ) : (
    <span className="text-caption text-mute">–</span>
  );

const NumbersStrip = ({ numbers }: { readonly numbers: LeagueNumbers }) => (
  <section aria-labelledby="league-numbers" className="mb-4 rounded-xl border border-line bg-surface p-4">
    <h3 id="league-numbers" className="text-small font-semibold text-mute">
      This season in numbers · {numbers.matches} matches
    </h3>
    <dl className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-[repeat(3,auto)_minmax(14rem,1fr)]">
      <div>
        <dt className="text-caption text-mute">Goals a match</dt>
        <dd className="font-display text-heading font-bold tabular-nums">
          {numbers.goalsPerMatch.toFixed(2)}
        </dd>
      </div>
      <div>
        <dt className="text-caption text-mute">Both score</dt>
        <dd className="font-display text-heading font-bold tabular-nums">
          {percent(numbers.bothScoredShare)}
        </dd>
      </div>
      <div>
        <dt className="text-caption text-mute">Over 2.5</dt>
        <dd className="font-display text-heading font-bold tabular-nums">{percent(numbers.over25Share)}</dd>
      </div>
      <div className="col-span-3 sm:col-span-1">
        <dt className="text-caption text-mute">
          Home {percent(numbers.homeWinShare)} · Draw {percent(numbers.drawShare)} · Away{' '}
          {percent(numbers.awayWinShare)}
        </dt>
        <dd aria-hidden="true" className="mt-2 flex h-2.5 overflow-hidden rounded-full">
          <span className="bg-pitch" style={{ width: percent(numbers.homeWinShare) }} />
          <span className="bg-draw" style={{ width: percent(numbers.drawShare) }} />
          <span className="bg-referee" style={{ width: percent(numbers.awayWinShare) }} />
        </dd>
      </div>
    </dl>
  </section>
);

const Row = ({ row }: { readonly row: LeagueTableRow }) => (
  <tr className="[&>td]:border-b [&>td]:border-line [&>td]:px-2.5 [&>td]:py-2">
    <td className="w-8 text-right tabular-nums">{row.position}</td>
    <td>
      <span className="flex min-w-0 items-center gap-2">
        <Crest
          teamName={row.club}
          colour={PLAIN_CREST}
          {...(row.crestUrl ? { logoUrl: row.crestUrl } : {})}
          className="size-6 text-[0.5rem] lg:size-8 lg:text-[0.625rem]"
        />
        <span className="truncate font-semibold">{row.club}</span>
      </span>
    </td>
    <td className="text-right tabular-nums">{row.played}</td>
    <td className="hidden text-right tabular-nums sm:table-cell">{row.won}</td>
    <td className="hidden text-right tabular-nums sm:table-cell">{row.drawn}</td>
    <td className="hidden text-right tabular-nums sm:table-cell">{row.lost}</td>
    <td className="hidden text-right tabular-nums md:table-cell">
      {row.goalsFor}:{row.goalsAgainst}
    </td>
    <td className="text-right tabular-nums">
      {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
    </td>
    <td className="text-right font-display text-body font-bold tabular-nums">{row.points}</td>
    <td className="hidden text-right sm:table-cell">
      <FormChips form={row.form} />
    </td>
  </tr>
);

const TableView = ({ table }: { readonly table: LeagueTable }) => (
  <div className="overflow-x-auto rounded-xl border border-line bg-surface">
    <table className="w-full border-collapse text-small">
      <caption className="sr-only">
        {table.league} {table.season}/{String(table.season + 1).slice(2)} table
      </caption>
      <thead>
        <tr className="text-caption text-mute [&>th]:border-b [&>th]:border-line [&>th]:px-2.5 [&>th]:py-2 [&>th]:font-semibold">
          <th scope="col" className="text-right">
            #
          </th>
          <th scope="col" className="text-left">
            Club
          </th>
          <th scope="col" className="text-right">
            <abbr title="Played">P</abbr>
          </th>
          <th scope="col" className="hidden text-right sm:table-cell">
            <abbr title="Won">W</abbr>
          </th>
          <th scope="col" className="hidden text-right sm:table-cell">
            <abbr title="Drawn">D</abbr>
          </th>
          <th scope="col" className="hidden text-right sm:table-cell">
            <abbr title="Lost">L</abbr>
          </th>
          <th scope="col" className="hidden text-right md:table-cell">
            Goals
          </th>
          <th scope="col" className="text-right">
            <abbr title="Goal difference">GD</abbr>
          </th>
          <th scope="col" className="text-right">
            Pts
          </th>
          <th scope="col" className="hidden text-right sm:table-cell">
            Form
          </th>
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row) => (
          <Row key={row.club} row={row} />
        ))}
      </tbody>
    </table>
  </div>
);

const LeagueTableView = ({ leagueId }: { readonly leagueId: number }) => {
  const league = realLeagueById(leagueId);
  const { data: table, isError, isPending, refetch } = useLeagueTableQuery(leagueId);

  return table ? (
    <>
      {table.numbers ? <NumbersStrip numbers={table.numbers} /> : null}
      <TableView table={table} />
    </>
  ) : isError ? (
    <div className="rounded-xl border border-line bg-surface p-5">
      <p role="alert" className="font-semibold">
        Couldn’t load the {league?.name} table.
      </p>
      <p className="mt-1 text-small text-mute">
        Real tables need the football data switched on. If it is, try again in a moment.
      </p>
      <Button className="mt-3" onClick={() => void refetch()}>
        Try again
      </Button>
    </div>
  ) : isPending ? (
    <div className="h-[36rem] animate-pulse rounded-xl bg-surface" aria-busy="true" />
  ) : (
    <p className="rounded-xl border border-line bg-surface p-5 text-mute">No table for {league?.name} yet.</p>
  );
};

/** Every league and cup, by country: the real table, then the cups under it and how far each has got. */
export const LeaguesScreen = () => {
  const [groupId, setGroupId] = useState(COMPETITION_GROUPS[0]?.id ?? 'england');
  const group = COMPETITION_GROUPS.find((option) => option.id === groupId) ?? COMPETITION_GROUPS[0];
  const league = group?.leagueId ? realLeagueById(group.leagueId) : undefined;

  return (
    <section aria-label="Leagues and cups" className="mx-auto max-w-[760px] px-4 pt-8 pb-24 sm:px-6 lg:max-w-[1320px]">
      <PageHeader title="Leagues & Cups">
        The real tables, plus the cups and international games, and how far each has got. Form is each
        club’s last five, newest on the right.
      </PageHeader>

      <div
        role="group"
        aria-label="Country"
        className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
      >
        {COMPETITION_GROUPS.map((option) => {
          const isActive = option.id === group?.id;
          const optionLogo = option.leagueId ? realLeagueById(option.leagueId)?.logo : undefined;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setGroupId(option.id)}
              className={cn(
                'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-3.5 text-small font-semibold transition-colors',
                isActive
                  ? 'border-pick bg-pick text-pick-ink'
                  : 'border-line bg-surface text-ink hover:border-ink/30',
              )}
            >
              {optionLogo ? <LeagueLogo src={optionLogo} className="size-6" /> : null}
              {option.label}
            </button>
          );
        })}
      </div>

      {group?.leagueId ? (
        <>
          <h3 className="mb-2 font-display text-body font-bold">{league?.name ?? 'League'}</h3>
          <LeagueTableView leagueId={group.leagueId} />
        </>
      ) : null}

      {group && group.cups.length > 0 ? (
        <>
          <h3 className="mt-6 mb-2 font-display text-body font-bold">
            {group.leagueId ? 'Cups' : 'Cups and games'}
          </h3>
          <div className="grid gap-3">
            {group.cups.map((cup) => (
              <CupCard key={cup.name} cup={cup} />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
};

const SNIPPET_CUPS = 3;

const CupStageRow = ({ cup }: { readonly cup: Cup }) => {
  const view = useCupView(cup);
  const logo = leagueLogoFor(cup.league);
  return (
    <span className="flex items-center justify-between gap-3">
      <span className="flex min-w-0 items-center gap-2">
        {logo ? <LeagueLogo src={logo} className="size-6" /> : null}
        <span className="truncate font-semibold">{cup.name}</span>
      </span>
      <span className="shrink-0 text-mute">{view.isLoading ? '…' : cupStageLabel(view.cup)}</span>
    </span>
  );
};

/** The Home card: a few cups and the stage each has reached. The whole card opens the Leagues & Cups page. */
export const LeaguesSnippet = () => {
  const cups = COMPETITION_GROUPS.flatMap((group) => group.cups).slice(0, SNIPPET_CUPS);
  return (
    <span className="grid gap-1.5 text-small">
      {cups.map((cup) => (
        <CupStageRow key={cup.name} cup={cup} />
      ))}
      <span className="text-mute">Tables and cup progress, country by country.</span>
    </span>
  );
};
