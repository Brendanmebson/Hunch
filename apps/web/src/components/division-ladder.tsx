import { DIVISIONS, type DivisionTier } from '@hunch/scoring';
import { DivisionBadge } from '@/components/progress-icons';
import { cn } from '@/lib/cn';

type DivisionLadderProps = {
  /** The player's own division, picked out from the rest. */
  readonly tier: DivisionTier;
  /** Name each division under its icon. Off where space is tight. */
  readonly showNames?: boolean;
  readonly className?: string | undefined;
};

/** Every division's icon, lowest to highest, with the player's own picked out. */
export const DivisionLadder = ({ tier, showNames = false, className }: DivisionLadderProps) => (
  <ol className={cn('flex flex-wrap items-end gap-2', className)} aria-label="All divisions">
    {DIVISIONS.map((division) => {
      const isOwn = division.tier === tier;
      return (
        <li
          key={division.tier}
          aria-current={isOwn ? 'true' : undefined}
          className={cn(
            'flex flex-col items-center gap-1 rounded-lg px-1 pt-1 pb-1.5',
            isOwn ? 'bg-soft ring-2 ring-pick' : 'opacity-55',
          )}
        >
          <DivisionBadge tier={division.tier} className="h-8 w-6" />
          {showNames ? (
            <span className="max-w-[5.5rem] text-center text-micro leading-tight font-semibold">
              {division.name}
            </span>
          ) : (
            <span className="sr-only">{division.name}</span>
          )}
        </li>
      );
    })}
  </ol>
);
