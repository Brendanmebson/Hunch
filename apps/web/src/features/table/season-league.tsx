'use client';

import { YOU } from '@hunch/supabase';
import type { Group } from '@hunch/types';
import { PlayerName } from '@/features/looks/player-name';
import { cn } from '@/lib/cn';
import { useSeasonTableQuery } from '@/lib/data/queries';

/** The whole season's table, for groups with the Season league perk. Renders nothing without it. */
export const SeasonLeagueTable = ({ group }: { readonly group: Group }) => {
  const { data } = useSeasonTableQuery(group.id);
  if (!data?.isUnlocked) return null;
  const hasResults = data.rows.some((row) => row.picks > 0);
  return (
    <section aria-labelledby="season-league-title" className="mt-8">
      <h2 id="season-league-title" className="mb-3 font-display text-heading font-bold">
        Season league
      </h2>
      {hasResults ? (
        <ol className="grid gap-1 rounded-xl border border-line bg-surface p-3 text-small">
          {data.rows.map((row) => (
            <li
              key={row.playerName}
              className={cn(
                'grid grid-cols-[2rem_minmax(0,1fr)_auto_auto] items-center gap-3 rounded-md px-2 py-1.5',
                row.playerName === YOU && 'bg-pick/10 font-bold',
              )}
            >
              <span className="text-right text-mute tabular-nums">{row.rank}</span>
              <span className="truncate">
                <PlayerName name={row.playerName} picture linked />
              </span>
              <span className="text-mute tabular-nums">{row.right} right</span>
              <span className="font-display font-bold tabular-nums">{row.points} pts</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-mute">Nothing settled yet this season.</p>
      )}
    </section>
  );
};
