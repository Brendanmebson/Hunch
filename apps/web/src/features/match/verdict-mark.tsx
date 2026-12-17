import type { Verdict } from '@hunch/types';
import { Check, Minus, X } from 'lucide-react';
import { cn } from '@/lib/cn';

/** Right, wrong or void against the result. Nothing at all until there is a result. */
export const VerdictMark = ({
  verdict,
  isSettled,
  className,
}: {
  readonly verdict: Verdict;
  readonly isSettled: boolean;
  readonly className?: string;
}) => {
  if (!isSettled) return null;
  const [Icon, label, tone] =
    verdict === null
      ? [Minus, 'Void', 'text-mute']
      : verdict
        ? [Check, 'Right', 'text-pick']
        : [X, 'Wrong', 'text-danger'];
  return (
    <span className={cn('inline-flex items-center gap-1 text-caption font-bold', tone, className)}>
      <Icon aria-hidden="true" className="size-4" />
      <span className="sr-only sm:not-sr-only">{label}</span>
    </span>
  );
};
