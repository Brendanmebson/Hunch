import type { GroupCall } from '@hunch/markets';
import { cn } from '@/lib/cn';
import { toPercent } from '@/lib/format';

type CallChipsProps = {
  readonly calls: readonly GroupCall[];
  readonly tone?: 'light' | 'dark';
  readonly className?: string;
};

/** The group's call, at most three chips: "Result: Chelsea 72%". The rest live on the match page. */
export const CallChips = ({ calls, tone = 'light', className }: CallChipsProps) => (
  <ul className={cn('flex flex-wrap gap-1.5', className)}>
    {calls.length === 0 ? (
      <li className="rounded-md bg-soft px-2.5 py-1.5 text-small text-mute">
        No group call yet: needs three people agreeing on a market
      </li>
    ) : (
      calls.map((call) => (
        <li
          key={call.market.key}
          className={cn(
            'max-w-full rounded-md px-2.5 py-1 text-small font-bold',
            tone === 'dark' ? 'bg-chalk text-pitch-deep' : 'bg-soft text-ink',
          )}
        >
          <span className="break-words">{call.text}</span>
          <span className="ml-1.5 font-medium whitespace-nowrap opacity-70 tabular-nums">
            {toPercent(call.share)}%
          </span>
        </li>
      ))
    )}
  </ul>
);
