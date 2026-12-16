'use client';

import { weekStartOf } from '@hunch/scoring';
import { Heart } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/cn';
import { useKudosStore } from './kudos-store';

type KudosButtonProps = {
  readonly groupId: string;
  readonly playerName: string;
  readonly className?: string;
};

const todayIso = (): string => new Date().toISOString().slice(0, 10);

/** One tap to cheer a friend on this week. Tap again to take it back. */
export const KudosButton = ({ groupId, playerName, className }: KudosButtonProps) => {
  const key = `${groupId}|${weekStartOf(todayIso())}|${playerName}`;
  const isSent = useKudosStore((state) => state.sent[key] === true);
  const toggle = useKudosStore((state) => state.toggle);
  return (
    <button
      type="button"
      aria-pressed={isSent}
      aria-label={isSent ? `Take back kudos to ${playerName}` : `Send kudos to ${playerName}`}
      onClick={() => {
        toggle(key);
        if (!isSent) toast.success(`Kudos sent to ${playerName}`);
      }}
      className={cn(
        'inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-small font-semibold transition-[background-color,transform] duration-150 active:scale-[0.94]',
        isSent ? 'border-transparent bg-[#e11d48] text-white' : 'border-line bg-surface hover:bg-soft',
        className,
      )}
    >
      <Heart aria-hidden="true" className={cn('size-4', isSent && 'fill-current')} />
      {isSent ? 'Kudos sent' : 'Kudos'}
    </button>
  );
};
