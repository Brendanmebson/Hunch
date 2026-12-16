'use client';

import { YOU } from '@hunch/supabase';
import type { PlayerRow } from '@hunch/types';
import Link from 'next/link';
import { PlayerAvatar } from '@/features/profile/player-avatar';
import { FollowButton } from './follow-button';
import { profilePath } from './player-link';

/** Players, one to a line: picture, username, division and rank, then follow. */
export const PlayerList = ({ players }: { readonly players: readonly PlayerRow[] }) => (
  <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
    {players.map((player) => (
      <li
        key={player.username}
        className="flex items-center gap-3 rounded-xl border border-line bg-surface py-2 pr-2 pl-3"
      >
        <Link href={profilePath(player.name)} className="flex min-h-11 min-w-0 flex-1 items-center gap-3">
          <PlayerAvatar name={player.name} className="size-10" />
          <span className="min-w-0">
            <b className="block truncate font-semibold">
              {player.name === YOU ? 'You' : `@${player.username}`}
            </b>
            <span className="block truncate text-caption text-mute">
              {player.rank ? `#${player.rank} in ${player.division}` : player.division}
              {player.followsYou ? ' · follows you' : ''}
            </span>
          </span>
        </Link>
        {player.name === YOU ? null : <FollowButton player={player} />}
      </li>
    ))}
  </ul>
);
