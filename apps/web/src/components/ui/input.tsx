import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

type InputProps = ComponentProps<'input'>;

/** shadcn/ui input on Hunch tokens. 16px text so iOS doesn't zoom on focus. */
export const Input = ({ className, ...props }: InputProps) => (
  <input
    className={cn(
      'min-h-12 w-full rounded-lg border border-line bg-surface px-3.5 text-body text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-mute/80 focus-visible:border-pick focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus/70 aria-invalid:border-danger disabled:opacity-60',
      className,
    )}
    {...props}
  />
);
