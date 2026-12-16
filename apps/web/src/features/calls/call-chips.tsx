import type { GroupCall } from '@hunch/markets';
import { cn } from '@/lib/cn';
import { toPercent } from '@/lib/format';

type CallChipsProps = {
  readonly calls: readonly GroupCall[];
  readonly tone?: 'light' | 'dark';
  readonly className?: string;
};

/** Glue "No. 9" and the like together so a name never breaks between a prefix and its number. */
const keepTogether = (text: string): string => text.replace(/\b(No\.|#)\s+(?=\d)/g, '$1\u00A0');

/** Split off the last word so it can sit with the percent and never wrap alone. */
const splitLastWord = (text: string): readonly [string, string] => {
  const glued = keepTogether(text);
  const at = glued.lastIndexOf(' ');
  return at === -1 ? ['', glued] : [glued.slice(0, at + 1), glued.slice(at + 1)];
};

/** The group's call, at most four chips: "Result: Chelsea 72%". The rest live on the match page. */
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
          {(() => {
            const [head, tail] = splitLastWord(call.text);
            return (
              <span className="text-pretty break-words">
                {head}
                <span className="whitespace-nowrap">
                  {tail}
                  <span className="ml-1.5 font-medium opacity-70 tabular-nums">{toPercent(call.share)}%</span>
                </span>
              </span>
            );
          })()}
        </li>
      ))
    )}
  </ul>
);
