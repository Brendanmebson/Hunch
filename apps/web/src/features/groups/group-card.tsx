'use client';

import { YOU } from '@hunch/supabase';
import type { Group } from '@hunch/types';
import { PlayerName } from '@/features/looks/player-name';
import { useGroupTable } from '@/features/table/use-table';
import { GroupCrestBadge } from '@/components/group-crest';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

type GroupCardProps = {
  readonly group: Group;
  readonly isActive: boolean;
  readonly onView: (groupId: string) => void;
};

/** How many rows of the table a card shows, plus your own row if you're below them. */
const CARD_ROWS = 5;

/** The group's table, as a card shows it: the top of it, and your own row. */
const CardTable = ({ group }: { readonly group: Group }) => {
  const state = useGroupTable(group);
  if (state.status === 'loading')
    return <div className="h-24 animate-pulse rounded-lg bg-soft" aria-busy="true" />;
  if (state.status === 'error')
    return (
      <p className="text-small text-mute">
        Couldn’t load the table.{' '}
        <button
          type="button"
          className="font-semibold text-ink underline underline-offset-2"
          onClick={state.retry}
        >
          Try again
        </button>
      </p>
    );
  const { rows } = state.table;
  if (!rows.some((row) => row.picks > 0))
    return <p className="text-small text-mute">No results yet. The table fills at full time.</p>;
  const top = rows.slice(0, CARD_ROWS);
  const you = rows.find((row) => row.playerName === YOU);
  const shown = you && !top.includes(you) ? [...top, you] : top;
  return (
    <ol className="grid gap-1.5 text-small">
      {shown.map((row) => (
        <li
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
        </li>
      ))}
    </ol>
  );
};

export const GroupCard = ({ group, isActive, onView }: GroupCardProps) => (
  <article
    className={cn(
      'flex flex-col gap-3 rounded-xl border bg-surface p-4',
      isActive ? 'border-pick shadow-[inset_0_0_0_1px_var(--hunch-pick)]' : 'border-line',
    )}
  >
    <div className="flex items-start gap-2">
      {group.kind === 'private' ? <GroupCrestBadge groupId={group.id} className="size-8" /> : null}
      <h2 className="mr-auto min-w-0 font-display text-heading leading-tight font-bold break-words">
        {group.name}
      </h2>
      <span
        className={cn(
          'shrink-0 rounded-sm px-2 py-0.5 text-micro font-bold',
          group.kind === 'global' ? 'bg-referee text-referee-ink' : 'bg-soft text-mute',
        )}
      >
        {group.kind === 'global' ? 'Global' : 'Private'}
      </span>
    </div>
    <CardTable group={group} />
    <div className="mt-auto pt-1">
      {isActive ? (
        <p className="font-semibold text-pick">Viewing this group</p>
      ) : (
        <Button onClick={() => onView(group.id)}>View group</Button>
      )}
    </div>
  </article>
);
