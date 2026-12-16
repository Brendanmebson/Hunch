'use client';

import { Flame } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { cn } from '@/lib/cn';
import { useRewardsQuery } from '@/lib/data/queries';

/** The check-in streak. Grey until the player predicts or plays today, then the flame lights. */
export const StreakBadge = () => {
  const { data: rewards } = useRewardsQuery();
  const isLit = rewards?.checkedInToday ?? false;
  const wasLit = useRef<boolean | null>(null);

  // Says so when playing lights the flame, but not when a page opens with it already lit.
  useEffect(() => {
    if (!rewards) return;
    if (wasLit.current === false && rewards.checkedInToday)
      toast.success(`Your flame is lit: ${rewards.streakDays}-day streak`);
    wasLit.current = rewards.checkedInToday;
  }, [rewards]);

  return (
    <Link
      href="/shop#check-in"
      data-tour="top-streak"
      aria-label={
        rewards
          ? `${rewards.streakDays}-day streak. ${isLit ? 'Done for today.' : 'Make a prediction or play a game to light it.'}`
          : 'Daily streak'
      }
      className={cn(
        'inline-flex min-h-11 shrink-0 items-center gap-0.5 rounded-full border py-1 pr-2.5 pl-2 sm:gap-1 sm:pr-3 sm:pl-2.5 text-small font-bold tabular-nums transition-colors',
        isLit
          ? 'border-referee-deep bg-referee/25 text-ink'
          : 'border-line bg-surface text-mute hover:bg-soft',
      )}
    >
      <Flame
        aria-hidden="true"
        className={cn('size-5', isLit && 'animate-flame-flicker fill-referee text-[#e8590c]')}
      />
      {rewards ? rewards.streakDays : <span className="h-4 w-3 animate-pulse rounded bg-soft" />}
    </Link>
  );
};
