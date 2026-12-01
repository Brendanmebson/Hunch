import type { CallTallies } from '@hunch/markets';
import { cn } from '@/lib/cn';

const LINES = [0.5, 1.5, 2.5, 3.5, 4.5] as const;
/** The highest line at least this share of the group backs "over" on gets highlighted. */
const CONFIDENT_SHARE = 0.6;

type Rung = { readonly line: number; readonly overs: number; readonly total: number };

const rungsFrom = (tallies: CallTallies): Rung[] =>
  LINES.map((line) => {
    const options = tallies.get(`ou${line}`);
    const overs = options?.get('O') ?? 0;
    return { line, overs, total: overs + (options?.get('U') ?? 0) };
  });

type GoalsLadderProps = { readonly tallies: CallTallies; readonly tone?: 'light' | 'dark' };

/** How many goals the group expects: over/under picks on each total-goals line. */
export const GoalsLadder = ({ tallies, tone = 'light' }: GoalsLadderProps) => {
  const rungs = rungsFrom(tallies);
  const confident = [...rungs]
    .reverse()
    .find((rung) => rung.total >= 2 && rung.overs / rung.total >= CONFIDENT_SHARE);
  return (
    <dl className="grid gap-1.5">
      {rungs.map((rung) => {
        const isConfident = confident?.line === rung.line;
        const width = rung.total ? Math.round((rung.overs / rung.total) * 100) : 0;
        return (
          <div
            key={rung.line}
            className="grid grid-cols-[4.6em_minmax(0,1fr)_6.6em] items-center gap-2.5 text-small"
          >
            <dt>Over {rung.line}</dt>
            <dd
              className={cn('h-3 overflow-hidden rounded-full', tone === 'dark' ? 'bg-white/15' : 'bg-soft')}
            >
              <span
                className={cn(
                  'block h-full origin-left rounded-full transition-[width] duration-500 ease-out',
                  tone === 'dark'
                    ? isConfident
                      ? 'bg-chalk'
                      : 'bg-referee'
                    : isConfident
                      ? 'bg-pick'
                      : 'bg-pick/45',
                )}
                style={{ width: `${width}%` }}
              />
            </dd>
            <dd className="text-right whitespace-nowrap tabular-nums">
              {rung.total ? `${rung.overs} of ${rung.total} yes` : 'no picks'}
            </dd>
          </div>
        );
      })}
    </dl>
  );
};
