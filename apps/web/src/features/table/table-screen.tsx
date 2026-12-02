'use client';

import { YOU } from '@hunch/supabase';
import Link from 'next/link';
import { Crest } from '@/components/crest';
import { PageHeader } from '@/components/page-header';
import { PlayerName } from '@/features/looks/player-name';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { useActiveGroup } from '@/stores/active-group-store';
import { ProgressPanel } from '@/features/progress/progress-panel';
import { useGroupTable, type FinishedMatch } from './use-table';

/** The first calls shown on a result card; the rest are behind "+N more". */
const CALLS_SHOWN = 12;

const ResultCard = ({ match }: { readonly match: FinishedMatch }) => {
  const { fixture, outcome, record } = match;
  const shown = record.marked.slice(0, CALLS_SHOWN);
  const finalScore = `${outcome.h1 + outcome.h2} – ${outcome.a1 + outcome.a2}`;
  return (
    <article className="grid gap-2.5 rounded-lg border border-line bg-surface p-3.5">
      <h3 className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 font-semibold">
        <span className="flex min-w-0 items-center gap-2">
          <Crest
            teamName={fixture.home.name}
            logoUrl={fixture.home.logoUrl}
            colour={fixture.home.colour}
            className="size-9 text-caption lg:size-12"
          />
          <span className="break-words">{fixture.home.name}</span>
        </span>
        <span className="text-center font-display text-heading font-bold whitespace-nowrap tabular-nums">
          {finalScore}
          <small className="block font-sans text-caption font-medium text-mute">
            HT {outcome.h1}–{outcome.a1}
          </small>
        </span>
        <span className="flex min-w-0 flex-row-reverse items-center gap-2 text-right">
          <Crest
            teamName={fixture.away.name}
            logoUrl={fixture.away.logoUrl}
            colour={fixture.away.colour}
            className="size-9 text-caption lg:size-12"
          />
          <span className="break-words">{fixture.away.name}</span>
        </span>
      </h3>
      <p className="text-caption font-semibold text-mute">
        Group got {record.rightCount} of {record.marked.length} calls right
      </p>
      <ul className="flex flex-wrap gap-1.5">
        {shown.length ? (
          shown.map(({ call, isRight }) => (
            <li key={call.market.key} className="rounded-md bg-soft px-2.5 py-1 text-small font-bold">
              {call.text}{' '}
              <span className={isRight ? 'text-pick' : 'text-danger'}>{isRight ? 'right' : 'wrong'}</span>
            </li>
          ))
        ) : (
          <li className="rounded-md bg-soft px-2.5 py-1.5 text-small text-mute">No calls</li>
        )}
        {record.marked.length > CALLS_SHOWN ? (
          <li>
            <Link
              href={`/match/${fixture.id}`}
              className="inline-flex min-h-8 items-center rounded-md border border-dashed border-current px-2.5 text-small font-bold"
            >
              +{record.marked.length - CALLS_SHOWN} more
            </Link>
          </li>
        ) : null}
      </ul>
    </article>
  );
};

export const TableScreen = () => {
  const group = useActiveGroup();
  const state = useGroupTable(group);
  const table = state.status === 'ready' ? state.table : null;

  return (
    <section className="mx-auto max-w-[1180px] px-4 pt-8 pb-24 sm:px-6">
      <PageHeader title={group ? `${group.name} table` : 'Table'}>
        Today’s finished matches. One point for each right pick; three for an exact score, half-time score,
        HT/FT, exact goals, first or last scorer and hat-tricks. Void picks (like draw no bet on a draw) don’t
        count.
      </PageHeader>
      <ProgressPanel />
      <h2 className="mb-3 font-display text-heading font-bold">{group ? `${group.name} today` : 'Today'}</h2>
      {table ? (
        <>
          <div className="overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="w-full border-collapse text-body">
              <caption className="sr-only">{group?.name} table</caption>
              <thead>
                <tr className="text-caption text-mute [&>th]:border-b [&>th]:border-line [&>th]:px-3 [&>th]:py-2.5 [&>th]:font-semibold">
                  <th scope="col" className="text-right">
                    #
                  </th>
                  <th scope="col" className="text-left">
                    Player
                  </th>
                  <th scope="col" className="text-right">
                    Picks
                  </th>
                  <th scope="col" className="text-right">
                    Right
                  </th>
                  <th scope="col" className="text-right">
                    Points
                  </th>
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row) => {
                  const isYou = row.playerName === YOU;
                  return (
                    <tr
                      key={row.playerName}
                      aria-current={isYou ? 'true' : undefined}
                      className={cn(
                        '[&>td]:border-b [&>td]:border-line [&>td]:px-3 [&>td]:py-2.5',
                        isYou && 'bg-pick/10 font-bold',
                      )}
                    >
                      <td className="text-right tabular-nums">{row.rank}</td>
                      <td className="max-w-[12rem] break-words">
                        <PlayerName name={row.playerName} />
                      </td>
                      <td className="text-right tabular-nums">{row.picks}</td>
                      <td className="text-right tabular-nums">{row.right}</td>
                      <td className="text-right tabular-nums">{row.points}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <h2 className="mt-8 mb-3 font-display text-heading font-bold">How the group’s call did</h2>
          {table.matches.length ? (
            <div className="grid gap-3">
              {table.matches.map((match) => (
                <ResultCard key={match.fixture.id} match={match} />
              ))}
            </div>
          ) : (
            <p className="text-mute">No matches have finished yet today. Results land here at full time.</p>
          )}
        </>
      ) : state.status === 'error' ? (
        <div className="rounded-xl border border-line bg-surface p-5">
          <p role="alert" className="font-semibold">
            Couldn’t load the table.
          </p>
          <p className="mt-1 text-small text-mute">Check your connection, then try again.</p>
          <Button className="mt-3" onClick={state.retry}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="h-80 animate-pulse rounded-xl bg-surface" aria-busy="true" />
      )}
    </section>
  );
};
