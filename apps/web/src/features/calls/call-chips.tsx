import type { GroupCall } from '@hunch/markets';
import Link from 'next/link';
import { cn } from '@/lib/cn';
import { toPercent } from '@/lib/format';

type CallChipsProps = {
  readonly calls: readonly GroupCall[];
  /** How many more calls there are beyond these. */
  readonly moreCount?: number;
  readonly moreHref?: string;
  readonly tone?: 'light' | 'dark';
  readonly className?: string;
};

/** The group's top calls as chips: "Result: Chelsea 72%". */
export const CallChips = ({ calls, moreCount = 0, moreHref, tone = 'light', className }: CallChipsProps) => (
  <ul className={cn('flex flex-wrap gap-1.5', className)}>
    {calls.length === 0 ? (
      <li className="rounded-md bg-soft px-2.5 py-1.5 text-small text-mute">
        No call yet: needs two picks on a market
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
    {moreCount > 0 && moreHref ? (
      <li>
        <Link
          href={moreHref}
          // The whole card already links to the match, so this is a pointer shortcut, not a second tab stop.
          tabIndex={-1}
          aria-hidden="true"
          className="relative z-10 inline-flex items-center rounded-md border border-dashed border-current px-2.5 py-1 text-small font-bold before:absolute before:-inset-2 before:content-['']"
        >
          +{moreCount} more
        </Link>
      </li>
    ) : null}
  </ul>
);
