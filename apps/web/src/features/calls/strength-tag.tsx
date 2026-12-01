import { callStrength, type CallStrength } from '@hunch/markets';
import { cn } from '@/lib/cn';

const TAGS: Record<CallStrength, { readonly label: string; readonly className: string }> = {
  strong: { label: 'Strong', className: 'bg-pick text-pick-ink' },
  lean: { label: 'Lean', className: 'bg-soft text-ink' },
  split: { label: 'Split', className: 'bg-referee/45 text-ink' },
};

/** Strong is 75%+ behind one option, Lean 50%+, Split below that. */
export const StrengthTag = ({ share }: { readonly share: number }) => {
  const tag = TAGS[callStrength(share)];
  return (
    <span
      className={cn(
        'rounded-sm px-1.5 py-0.5 text-center text-micro font-bold whitespace-nowrap',
        tag.className,
      )}
    >
      {tag.label}
    </span>
  );
};
