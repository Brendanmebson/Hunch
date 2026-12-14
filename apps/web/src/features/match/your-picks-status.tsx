'use client';

import {
  MAX_PICKS_PER_MATCH,
  MISS_POINTS,
  pickCount,
  picksContradict,
  settlePicks,
} from '@hunch/markets';
import type { Fixture, Outcome, PickSet } from '@hunch/types';
import { useSlipStore } from '@/features/slip/slip-store';
import { cn } from '@/lib/cn';
import { formatKickoff, plural } from '@/lib/format';

type YourPicksStatusProps = {
  readonly fixture: Fixture;
  readonly isLocked: boolean;
  readonly outcome: Outcome | null;
  readonly saved: PickSet | undefined;
};

/** One line under "Your picks": the result after full time, "closed", or where the slip stands. */
export const YourPicksStatus = ({ fixture, isLocked, outcome, saved }: YourPicksStatusProps) => {
  const draft = useSlipStore((state) => state.drafts[fixture.id]);

  if (outcome) {
    const result = settlePicks(fixture, outcome, saved ?? {});
    return (
      <p className="mb-3 font-semibold text-pick">
        {result.counted
          ? `You got ${result.right} of ${result.counted} right for ${plural(result.points, 'point')}.`
          : 'You made no picks on this match.'}
      </p>
    );
  }
  if (isLocked)
    return (
      <p className="mb-3 inline-block rounded-md bg-soft px-2.5 py-1.5 text-small text-mute">
        {fixture.lockAt && fixture.lockAt !== fixture.kickoffAt
          ? `Picks for this matchweek closed at ${formatKickoff(fixture.lockAt)}, the first kick-off.`
          : 'Picks closed at kick-off.'}
      </p>
    );

  const current = draft ?? saved ?? {};
  const count = pickCount(current);
  const contradicts = picksContradict(fixture, current);
  const message = contradicts
    ? 'Some of your picks on this match contradict each other. Fix them before saving.'
    : draft
      ? `${plural(count, 'pick')} on your Hunch Slip, not saved yet. Open the slip at the bottom right to save.`
      : count
        ? `${plural(count, 'saved pick')}. Change anything and it goes back on your slip.`
        : 'Tap options to add them to your Hunch Slip.';
  const rules = `${count} of ${MAX_PICKS_PER_MATCH} picks used. A wrong pick costs ${MISS_POINTS}.`;
  return (
    <p
      role={contradicts ? 'alert' : undefined}
      className={cn('mb-3 text-small', contradicts ? 'font-semibold text-danger' : 'text-mute')}
    >
      {message} {rules}
    </p>
  );
};
