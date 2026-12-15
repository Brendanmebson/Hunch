'use client';

import { HEAD_TO_HEAD_POINTS } from '@hunch/scoring';
import { YOU } from '@hunch/supabase';
import type { Group } from '@hunch/types';
import { Button } from '@/components/ui/button';
import { PlayerName } from '@/features/looks/player-name';
import { HeadToHeadTile } from '@/features/progress/head-to-head-tile';
import { cn } from '@/lib/cn';
import { useHeadToHeadQuery } from '@/lib/data/queries';

const COLUMNS = [
  { short: 'P', long: 'Played', key: 'played' },
  { short: 'W', long: 'Won', key: 'won' },
  { short: 'D', long: 'Drawn', key: 'drawn' },
  { short: 'L', long: 'Lost', key: 'lost' },
  { short: 'Pts', long: 'Points', key: 'points' },
] as const;

/** A group's head-to-head: this week's match, then everyone's wins, draws and losses. */
export const HeadToHeadSection = ({ group }: { readonly group: Group }) => {
  const { data, isError, refetch } = useHeadToHeadQuery(group.id);

  return (
    <section id="head-to-head" aria-labelledby="h2h-table-title" className="mt-10 scroll-mt-24">
      <h2 id="h2h-table-title" className="font-display text-heading font-bold">
        Head-to-head
      </h2>
      <p className="mt-1 mb-3 text-small text-mute">
        {group.kind === 'global' ? 'Your division is' : 'Members are'} paired off each week, and the higher
        total wins. A win is {HEAD_TO_HEAD_POINTS.win} points and a draw {HEAD_TO_HEAD_POINTS.draw}.
      </p>
      {data ? (
        <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="w-full border-collapse text-small">
              <caption className="sr-only">{group.name} head-to-head table</caption>
              <thead>
                <tr className="text-caption text-mute [&>th]:border-b [&>th]:border-line [&>th]:px-2.5 [&>th]:py-2.5 [&>th]:font-semibold">
                  <th scope="col" className="text-right">
                    #
                  </th>
                  <th scope="col" className="text-left">
                    Player
                  </th>
                  {COLUMNS.map((column) => (
                    <th key={column.key} scope="col" className="text-right">
                      <abbr title={column.long}>{column.short}</abbr>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.table.map((row) => {
                  const isYou = row.playerName === YOU;
                  return (
                    <tr
                      key={row.playerName}
                      aria-current={isYou ? 'true' : undefined}
                      className={cn(
                        '[&>td]:border-b [&>td]:border-line [&>td]:px-2.5 [&>td]:py-2',
                        isYou && 'bg-pick/10 font-bold',
                      )}
                    >
                      <td className="text-right tabular-nums">{row.rank}</td>
                      <td className="max-w-[9rem] break-words sm:max-w-[14rem]">
                        <PlayerName name={row.playerName} picture linked />
                      </td>
                      {COLUMNS.map((column) => (
                        <td key={column.key} className="text-right tabular-nums">
                          {row[column.key]}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <HeadToHeadTile meeting={data.thisWeek} history={data.history} />
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-line bg-surface p-5">
          <p role="alert" className="font-semibold">
            Couldn’t load the head-to-head.
          </p>
          <Button className="mt-3" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="h-80 animate-pulse rounded-xl bg-surface" aria-busy="true" />
      )}
    </section>
  );
};
