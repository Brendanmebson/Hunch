import { CoinIcon } from '@/components/coin-icon';
import { cn } from '@/lib/cn';

const WEEK_DAYS = 7;

type CheckInStreakProps = {
  /** Check-ins in a row, counting today once it's in. */
  readonly streakDays: number;
  /** Whether today's check-in is already in. Until it is, today's slot stays grey. */
  readonly checkedInToday: boolean;
  readonly className?: string | undefined;
};

/**
 * Seven day slots for the current week of the streak. Days already checked in
 * are gold; today's slot is grey until the check-in turns it gold.
 */
export const CheckInStreak = ({ streakDays, checkedInToday, className }: CheckInStreakProps) => {
  // The streak counts finished days, so before today's check-in the next slot is today's, still grey.
  const goldDays = streakDays === 0 ? 0 : ((streakDays - 1) % WEEK_DAYS) + 1;
  const todaySlot = checkedInToday || goldDays === WEEK_DAYS ? null : goldDays + 1;
  const summary = checkedInToday
    ? `Checked in today. ${streakDays}-day streak.`
    : `${streakDays}-day streak. Make a prediction or play a game to keep it going.`;

  return (
    <div className={cn('rounded-xl border-2 border-line bg-surface p-3.5', className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-baseline gap-2 font-display text-title font-bold">
          <span className="tabular-nums">{streakDays}</span>
          <span className="font-sans text-small font-medium text-mute">day streak</span>
        </p>
        <p className="text-caption text-mute">{checkedInToday ? 'Done for today' : 'Predict or play to light it'}</p>
      </div>
      <ol className="mt-3 grid grid-cols-7 gap-1.5" role="img" aria-label={summary}>
        {Array.from({ length: WEEK_DAYS }, (_, index) => {
          const day = index + 1;
          const isGold = day <= goldDays;
          const isToday = todaySlot === day;
          return (
            <li
              key={day}
              className={cn(
                'grid place-items-center gap-1 rounded-lg py-2 transition-[background-color,box-shadow] duration-700 ease-out',
                isGold ? 'bg-referee text-referee-ink' : 'bg-soft text-mute',
                isToday && 'ring-2 ring-ink/25 ring-offset-1 ring-offset-surface',
              )}
            >
              {isGold ? <CoinIcon className="size-4" /> : <span className="size-4 rounded-full bg-line" />}
              <span className="text-micro font-bold tabular-nums">Day {day}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
