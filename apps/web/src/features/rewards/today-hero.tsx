'use client';

import { YOU } from '@hunch/supabase';
import type { Group } from '@hunch/types';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ZoneMarker } from '@/components/progress-icons';
import { CharacterFace } from '@/features/games/characters';
import { useGroupTable } from '@/features/table/use-table';
import { cn } from '@/lib/cn';
import {
  useMissionsQuery,
  useProgressQuery,
  useRepairableStreakQuery,
  useRewardsQuery,
} from '@/lib/data/queries';
import { coachSays } from './coach-line';
import { DailyRing } from './daily-ring';

type Step = { readonly id: string; readonly label: string; readonly href: string; readonly isDone: boolean };

const ordinal = (rank: number): string => {
  const tens = rank % 100;
  if (tens >= 11 && tens <= 13) return `${rank}th`;
  return `${rank}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[rank % 10] ?? 'th'}`;
};

/** Your rank among the friends in this group, so the number you chase is one you can win. */
const FriendRank = ({ group }: { readonly group: Group }) => {
  const state = useGroupTable(group);
  if (group.kind !== 'private' || state.status !== 'ready') return null;
  const { rows } = state.table;
  const you = rows.find((row) => row.playerName === YOU);
  if (!you || !rows.some((row) => row.picks > 0)) return null;
  return (
    <span>
      · {ordinal(you.rank)} of {rows.length} in {group.name}
    </span>
  );
};

const useTodaysSteps = (): readonly Step[] | null => {
  const { data: missions } = useMissionsQuery();
  if (!missions) return null;
  return missions
    .filter((mission) => mission.kind === 'daily')
    .map((mission) => ({
      id: mission.claimId,
      label: mission.title,
      href: mission.href,
      isDone: mission.status !== 'in_progress',
    }));
};

/**
 * The top of Home. One number to chase (your division points), one small ring to close today,
 * and a coach who says what's next. The ring resets daily; the division and season never finish.
 */
export const TodayHero = ({ group }: { readonly group: Group }) => {
  const { data: progress } = useProgressQuery();
  const { data: rewards } = useRewardsQuery();
  const { data: broken } = useRepairableStreakQuery();
  const steps = useTodaysSteps();
  const [showAll, setShowAll] = useState(false);
  const done = steps?.filter((step) => step.isDone).length ?? 0;
  const total = steps?.length ?? 0;
  const isRingClosed = total > 0 && done === total;

  // Says so when the ring closes during this visit, not when the page opens already closed.
  const wasClosed = useRef<boolean | null>(null);
  useEffect(() => {
    if (!steps) return;
    if (wasClosed.current === false && isRingClosed) toast.success('Ring closed. Nice one.');
    wasClosed.current = isRingClosed;
  }, [steps, isRingClosed]);

  if (!steps || !rewards) return <div className="h-28 animate-pulse rounded-xl bg-surface" />;

  const you = progress?.division.rows.find((row) => row.playerName === YOU);
  const coach = coachSays({
    streakDays: rewards.streakDays,
    checkedInToday: rewards.checkedInToday,
    isRingClosed,
    stepsLeft: total - done,
    repairableDays: broken?.days ?? null,
  });

  const next = steps.find((step) => !step.isDone);

  return (
    <section
      aria-label="Today"
      className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-line bg-surface p-3.5"
    >
      <Link href="/missions" aria-label="Open today’s missions" className="shrink-0 rounded-full">
        <DailyRing done={done} total={total} />
      </Link>

      <div className="min-w-0 flex-1 basis-48">
        <p className="text-micro font-semibold tracking-wide text-mute uppercase">
          {progress?.division.name ?? 'Your division'}
        </p>
        <p className="font-display text-[2rem] leading-none font-bold tabular-nums">
          {you ? you.total : 0}
          <span className="ml-1 font-sans text-small font-medium text-mute">pts this week</span>
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-small text-mute">
          {progress && you ? (
            <>
              <ZoneMarker zone={you.zone} />
              {ordinal(you.rank)} of {progress.division.rows.length}
            </>
          ) : (
            'Make a pick to join the table.'
          )}
          <FriendRank group={group} />
        </p>
      </div>

      <div className="flex min-w-0 basis-64 flex-1 items-center gap-2">
        <span
          className={cn('shrink-0', coach.mood === 'cheer' ? 'animate-coach-hop' : 'animate-coach-idle')}
        >
          <CharacterFace who="amara" className="size-11" />
        </span>
        <p
          aria-live="polite"
          className="origin-bottom-left rounded-[14px_14px_14px_4px] border border-line bg-soft px-3 py-2 text-small"
        >
          {coach.line}
          {next ? (
            <Link href={next.href} className="ml-1 font-semibold text-ink underline underline-offset-2">
              Next: {next.label}
            </Link>
          ) : null}
          <button
            type="button"
            aria-expanded={showAll}
            onClick={() => setShowAll((open) => !open)}
            className="ml-2 text-mute underline underline-offset-2"
          >
            {showAll ? 'Hide' : 'Show all'}
          </button>
        </p>
      </div>

      {showAll ? (
        <ul className="basis-full space-y-1 border-t border-line pt-3 text-small">
          {steps.map((step) => (
            <li key={step.id}>
              <Link
                href={step.href}
                className={cn('flex items-center gap-2', step.isDone && 'text-mute line-through')}
              >
                <span aria-hidden>{step.isDone ? '✓' : '○'}</span>
                {step.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
};
