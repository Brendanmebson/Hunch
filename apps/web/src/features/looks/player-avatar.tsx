'use client';

import { cn } from '@/lib/cn';
import { useLooks } from './use-looks';

type PlayerAvatarProps = {
  readonly initial: string;
  readonly size?: 'small' | 'large';
  readonly className?: string;
};

/** The player's yellow avatar, wearing their frame if they've equipped one. */
export const PlayerAvatar = ({ initial, size = 'small', className }: PlayerAvatarProps) => {
  const { frameColour, isChalkFrame } = useLooks();
  return (
    <span
      aria-hidden="true"
      style={frameColour ? { borderColor: frameColour } : undefined}
      className={cn(
        'grid shrink-0 place-items-center rounded-full border-transparent font-display font-bold',
        size === 'small' ? 'size-9 border-3 text-title' : 'size-18 border-5 text-[1.875rem]',
        isChalkFrame ? 'border-dashed bg-pitch-deep text-chalk' : 'bg-referee text-referee-ink',
        className,
      )}
    >
      {initial}
    </span>
  );
};
