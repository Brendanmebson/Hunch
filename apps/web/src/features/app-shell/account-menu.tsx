'use client';

import { useQuery } from '@tanstack/react-query';
import { LogOut, Target, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getAuthService } from '@/features/auth/get-auth-service';
import { PlayerFigure } from '@/features/profile/player-figure';
import { queryKeys } from '@/lib/data/queries';

/** The player's avatar: who's signed in, and signing out. */
export const AccountMenu = () => {
  const router = useRouter();
  const { data: session } = useQuery({
    queryKey: queryKeys.session,
    queryFn: () => getAuthService().getSession(),
  });
  const name = session?.displayName ?? 'You';

  const [signOutFailed, setSignOutFailed] = useState(false);

  const signOut = async () => {
    try {
      await getAuthService().signOut();
    } catch {
      setSignOutFailed(true);
      return;
    }
    router.replace('/');
    router.refresh();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account and settings"
        className="grid size-11 shrink-0 place-items-center rounded-full outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <PlayerFigure />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="text-small text-ink">
          {session?.username ? `@${session.username}` : name}
          {session?.email ? (
            <span className="block text-caption font-normal break-all text-mute">{session.email}</span>
          ) : null}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/profile">
            <UserRound aria-hidden="true" />
            Profile and wardrobe
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/missions">
            <Target aria-hidden="true" />
            Missions and games
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {signOutFailed ? (
          <p role="alert" className="px-3 py-1.5 text-caption text-danger">
            Couldn’t sign you out. Check your connection and try again.
          </p>
        ) : null}
        <DropdownMenuItem
          onSelect={(event) => {
            event.preventDefault();
            void signOut();
          }}
        >
          <LogOut aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
