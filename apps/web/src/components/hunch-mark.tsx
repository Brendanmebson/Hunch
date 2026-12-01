import { brand } from '@hunch/ui-tokens';
import { cn } from '@/lib/cn';

type HunchMarkProps = { readonly className?: string };

/** The Hunch ball mark from the prototype: a chalk ball with a pitch-green panel. */
export const HunchMark = ({ className }: HunchMarkProps) => (
  <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
    <circle cx="16" cy="16" r="14" fill={brand.chalk} stroke={brand.pitchDeep} strokeWidth="1.2" />
    <path d="M16 9l6 4.3-2.3 7H12.3L10 13.3z" fill={brand.pitchDeep} />
    <path
      d="M16 2v7M22 13.3l7-2.3M19.7 20.3l4.3 6M12.3 20.3L8 26.3M10 13.3L3 11"
      stroke={brand.pitchDeep}
      strokeWidth="1.6"
    />
  </svg>
);

type HunchWordmarkProps = { readonly className?: string };

export const HunchWordmark = ({ className }: HunchWordmarkProps) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 font-hero font-extrabold tracking-tight italic',
      className,
    )}
  >
    <HunchMark className="size-[1.1em]" />
    Hunch
  </span>
);
