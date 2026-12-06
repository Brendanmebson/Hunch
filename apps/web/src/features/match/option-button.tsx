'use client';

import type { MarketOption } from '@hunch/markets';
import type { Fixture, Verdict } from '@hunch/types';
import { Check, X } from 'lucide-react';
import Image from 'next/image';
import { memo } from 'react';
import { Crest } from '@/components/crest';
import { cn } from '@/lib/cn';

type OptionButtonProps = {
  readonly option: MarketOption;
  /** The club this option is about: its crest is shown big, in place of a player photo. */
  readonly crest?: Fixture['home'] | undefined;
  readonly isPicked: boolean;
  readonly isLocked: boolean;
  /** Can't also happen with the other picks on this match: greyed out, not pickable. */
  readonly isBlocked: boolean;
  /** After full time: whether the picked option came in. */
  readonly verdict: Verdict;
  readonly onPick: (optionKey: string) => void;
  readonly className?: string;
};

export const OptionButton = memo(
  ({ option, crest, isPicked, isLocked, isBlocked, verdict, onPick, className }: OptionButtonProps) => {
    const settled = isPicked && verdict !== null;
    return (
      <button
        type="button"
        aria-pressed={isPicked}
        aria-label={option.shortLabel ? option.label : undefined}
        disabled={isLocked || (isBlocked && !isPicked)}
        onClick={() => onPick(option.key)}
        className={cn(
          'inline-flex min-h-11 flex-auto items-center justify-center gap-2 rounded-lg border px-3 py-2 text-small font-medium transition-[background-color,border-color,transform] duration-150 ease-out active:scale-[0.97] disabled:cursor-default disabled:active:scale-100',
          isPicked
            ? 'border-pick bg-pick text-pick-ink'
            : 'border-line bg-canvas text-ink enabled:hover:border-pick',
          isBlocked && !isPicked && 'border-dashed bg-soft text-mute opacity-45',
          settled && verdict && 'ring-3 ring-pick ring-offset-2 ring-offset-surface',
          settled && !verdict && 'ring-3 ring-danger ring-offset-2 ring-offset-surface',
          className,
        )}
      >
        {settled ? (
          verdict ? (
            <Check aria-hidden="true" className="size-4" />
          ) : (
            <X aria-hidden="true" className="size-4" />
          )
        ) : crest ? (
          <Crest
            teamName={crest.name}
            colour={crest.colour}
            logoUrl={crest.logoUrl}
            className="size-8 shrink-0"
          />
        ) : option.photoUrl ? (
          <Image
            src={option.photoUrl}
            alt=""
            width={24}
            height={24}
            className="size-6 shrink-0 rounded-full bg-surface object-cover outline-1 -outline-offset-1 outline-black/10"
          />
        ) : null}
        <span className="break-words">{option.shortLabel ?? option.label}</span>
        {settled ? <span className="sr-only">{verdict ? ', right' : ', wrong'}</span> : null}
      </button>
    );
  },
);
OptionButton.displayName = 'OptionButton';
