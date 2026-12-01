'use client';

import { useQuery } from '@tanstack/react-query';
import { LogOut } from 'lucide-react';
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
import { formatPhoneNumber } from '@/features/auth/phone';
import { getAuthService } from '@/features/auth/get-auth-service';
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
        <span className="grid size-9 place-items-center rounded-full bg-referee font-display text-title font-bold text-referee-ink">
          {name.charAt(0).toUpperCase()}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="text-small text-ink">
          {name}
          {session?.phone ? (
            <span className="block text-caption font-normal text-mute">
              {formatPhoneNumber(session.phone)}
            </span>
          ) : null}
        </DropdownMenuLabel>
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
