import { brand } from '@hunch/ui-tokens';
import { cn } from '@/lib/cn';

/** The Hunch coin from the prototype: a yellow disc with an H. */
export const CoinIcon = ({ className }: { readonly className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('size-5.5 shrink-0', className)}>
    <circle cx="12" cy="12" r="11" fill={brand.referee} />
    <circle cx="12" cy="12" r="8" fill="none" stroke={brand.refereeDeep} strokeWidth="1.5" />
    <path d="M9 7.5v9M15 7.5v9M9 12h6" stroke="#5c4700" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);
