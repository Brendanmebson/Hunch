'use client';

import { useQuery } from '@tanstack/react-query';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { getAuthService } from '@/features/auth/get-auth-service';
import { queryKeys } from '@/lib/data/queries';

/** Sends a signed-in player without a username to pick one, then back to where they were. */
export const RequireUsername = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useQuery({
    queryKey: queryKeys.session,
    queryFn: () => getAuthService().getSession(),
  });

  useEffect(() => {
    if (session && session.username === null) {
      router.replace(`/welcome?next=${encodeURIComponent(pathname)}`);
    }
  }, [session, pathname, router]);

  return null;
};
