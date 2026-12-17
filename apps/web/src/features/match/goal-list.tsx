'use client';

import type { Fixture, MatchGoal } from '@hunch/types';
import { useMatchGoalsQuery } from '@/lib/data/queries';
import { cn } from '@/lib/cn';

/** "23′", or "45+2′" for stoppage time. */
export const minuteLabel = (goal: MatchGoal): string =>
  `${goal.minute}${goal.extra ? `+${goal.extra}` : ''}′`;

const KIND_LABEL: Readonly<Record<MatchGoal['kind'], string>> = {
  goal: '',
  penalty: ' (pen)',
  'own-goal': ' (og)',
};

const Goals = ({ goals, align }: { readonly goals: readonly MatchGoal[]; readonly align: 'start' | 'end' }) => (
  <ul className={cn('grid min-w-0 content-start gap-1', align === 'end' && 'justify-items-end text-right')}>
    {goals.map((goal, index) => (
      <li key={`${goal.minute}-${goal.extra}-${index}`} className="break-words">
        <span className="font-semibold">{goal.scorer ?? 'Goal'}</span>
        {KIND_LABEL[goal.kind]}
        <span className="ml-1.5 tabular-nums opacity-80">{minuteLabel(goal)}</span>
      </li>
    ))}
  </ul>
);

/**
 * Who has scored and when, under the score: home scorers on the left, away on the right.
 * Shows for live and finished matches, and refreshes each minute while live.
 */
export const GoalList = ({ fixture }: { readonly fixture: Fixture }) => {
  const { data: goals } = useMatchGoalsQuery(fixture.id, fixture.status.kind);
  if (!goals || goals.length === 0) return null;
  const home = goals.filter((goal) => goal.side === 'H');
  const away = goals.filter((goal) => goal.side === 'A');
  return (
    <div
      aria-label="Goals"
      role="group"
      className="mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-x-3 text-small"
    >
      <Goals goals={home} align="start" />
      <span aria-hidden="true" className="w-12 sm:w-24" />
      <Goals goals={away} align="end" />
    </div>
  );
};
