'use client';

import { BALLON_DOR_CONTENDERS, PAST_BALLON_DOR, SEASON_CLOSES_AT } from '@hunch/supabase';
import { useId, useState } from 'react';
import { SEASON_POINTS } from '@hunch/scoring';
import { cn } from '@/lib/cn';
import { useBallonDorPickQuery, useSaveBallonDorPickMutation } from '@/lib/data/queries';
import { SEASON_PROBLEM_MESSAGES } from './season-copy';
import { PastWinners } from './past-winner';
import { PlayerPicker } from './player-picker';
import { closesLabel } from './season-status';

/** The one award that belongs to no league. A tap saves it. */
export const BallonDorPicks = () => {
  const { data: pick } = useBallonDorPickQuery();
  const save = useSaveBallonDorPickMutation();
  const headingId = useId();
  const [message, setMessage] = useState<string | null>(null);
  // The deadline is a real date, so it's read off the real clock.
  const isClosed = Date.now() >= Date.parse(SEASON_CLOSES_AT);
  if (pick === undefined)
    return <div className="h-96 animate-pulse rounded-xl bg-surface" aria-busy="true" />;

  const choose = (player: string | null) => {
    setMessage(null);
    save.mutate(player, {
      onSuccess: (result) => {
        if (result.status === 'closed') setMessage('Predictions have closed.');
        if (result.status === 'invalid') setMessage(SEASON_PROBLEM_MESSAGES[result.problem]);
      },
      onError: () => setMessage('Couldn’t save. Check your connection and try again.'),
    });
  };

  return (
    <section
      aria-labelledby={headingId}
      className={cn('rounded-xl border border-line bg-surface p-4 sm:p-5', isClosed && 'grayscale')}
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={headingId} className="font-display text-heading font-bold">
          Ballon d’Or
        </h2>
        <p className="text-caption text-mute">
          {isClosed ? 'Predictions are in' : `Closes ${closesLabel(SEASON_CLOSES_AT)}`}
        </p>
      </div>
      <PlayerPicker
        label={`The world’s best this season · ${SEASON_POINTS.ballonDor} pts`}
        hint="One pick. It saves as you tap."
        past={<PastWinners label="2026 winner" winners={[PAST_BALLON_DOR]} />}
        players={BALLON_DOR_CONTENDERS}
        value={pick}
        disabled={isClosed || save.isPending}
        layout="grid"
        onChange={choose}
      />
      <p role="status" className={cn('mt-3 text-small font-semibold', message ? 'text-danger' : '')}>
        {message}
      </p>
    </section>
  );
};
