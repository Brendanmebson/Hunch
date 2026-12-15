'use client';

import { YOU } from '@hunch/supabase';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export const profilePath = (name: string): string =>
  name === YOU ? '/profile' : `/u/${encodeURIComponent(name.toLowerCase())}`;

export const chatPath = (username: string): string => `/chat/friends/${encodeURIComponent(username)}`;

/** Wraps a player's name or picture so it opens their profile. */
export const PlayerLink = ({
  name,
  className,
  children,
}: {
  readonly name: string;
  readonly className?: string;
  readonly children: ReactNode;
}) => (
  <Link href={profilePath(name)} className={cn('rounded-sm hover:underline', className)}>
    {children}
  </Link>
);
