'use client';

import { YOU, type RecapRow } from '@hunch/supabase';
import type { Group } from '@hunch/types';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { whatsAppShareUrl } from '@/features/groups/invite';
import { PlayerName } from '@/features/looks/player-name';
import { inviteLink } from '@/features/share/share-links';
import { useTrackEvent, useWeekRecapQuery } from '@/lib/data/queries';
import { plural } from '@/lib/format';

const ROWS_SHOWN = 3;

/** The message for the group chat: who won the week, and a way in for anyone who isn't playing yet. */
const recapMessage = (group: Group, rows: readonly RecapRow[], origin: string): string => {
  const lines = rows
    .slice(0, ROWS_SHOWN)
    .map(
      (row, index) => `${index + 1}. ${row.playerName === YOU ? 'Me' : row.playerName}: ${row.points} pts`,
    );
  const link = group.inviteCode ? `\n${inviteLink(origin, group.inviteCode, group.name)}` : '';
  return `${group.name}, the last 7 days on Hunch:\n${lines.join('\n')}${link}`;
};

/** The group's week in one card: who won it, where you finished, and a button to rub it in. */
export const WeekRecap = ({ group }: { readonly group: Group }) => {
  const { data: rows } = useWeekRecapQuery(group.id);
  const track = useTrackEvent();
  const winner = rows?.[0];
  // Nothing to say until something has been settled.
  if (!rows || !winner || winner.points === 0) return null;
  const yourIndex = rows.findIndex((row) => row.playerName === YOU);
  const you = rows[yourIndex];

  return (
    <section
      aria-labelledby="week-recap-title"
      className="mb-3 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-pitch p-4 text-chalk"
    >
      <div className="min-w-0">
        <h2 id="week-recap-title" className="text-micro font-semibold tracking-wide uppercase opacity-80">
          The last 7 days
        </h2>
        <p className="mt-1 font-display text-heading font-bold break-words">
          {winner.playerName === YOU ? (
            'You won the week'
          ) : (
            <>
              <PlayerName name={winner.playerName} picture linked /> won the week
            </>
          )}
        </p>
        <p className="text-small opacity-90">
          {plural(winner.right, 'right call')}, {winner.points} points.
          {you && yourIndex > 0 ? ` You’re ${yourIndex + 1} of ${rows.length} with ${you.points}.` : ''}
        </p>
      </div>
      <Button
        size="sm"
        className="bg-referee text-referee-ink hover:bg-referee/90"
        onClick={() => {
          track('result_shared');
          window.open(
            whatsAppShareUrl(recapMessage(group, rows, window.location.origin)),
            '_blank',
            'noopener',
          );
        }}
      >
        <MessageCircle aria-hidden="true" />
        Share the week
      </Button>
    </section>
  );
};
