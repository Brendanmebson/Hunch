import { cn } from '@/lib/cn';

const SIZE = 72;
const STROKE = 8;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type DailyRingProps = {
  readonly done: number;
  readonly total: number;
  readonly className?: string;
};

/**
 * Today's ring: one arc that fills as the day's small jobs get done and closes at the top.
 * It resets tomorrow, so there is always a fresh one to close.
 */
export const DailyRing = ({ done, total, className }: DailyRingProps) => {
  const share = total === 0 ? 0 : Math.min(1, done / total);
  const isClosed = total > 0 && done >= total;
  return (
    <div
      role="img"
      aria-label={isClosed ? 'Daily ring closed' : `Daily ring: ${done} of ${total} done`}
      className={cn(
        'relative grid shrink-0 place-items-center rounded-full',
        isClosed && 'animate-ring-pulse',
        className,
      )}
      style={{ width: SIZE, height: SIZE }}
    >
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" className="-rotate-90">
        <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" strokeWidth={STROKE} className="stroke-soft" />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - share)}
          className={cn(
            'transition-[stroke-dashoffset] duration-700 ease-out',
            isClosed ? 'stroke-referee-deep' : 'stroke-pick',
          )}
        />
      </svg>
      <span className="absolute grid place-items-center text-center leading-none">
        <span className="font-display text-title font-bold tabular-nums">
          {done}
          <span className="text-small font-medium text-mute">/{total}</span>
        </span>
              </span>
    </div>
  );
};
