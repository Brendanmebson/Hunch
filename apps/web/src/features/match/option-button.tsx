'use client';

import type { MarketOption, Price } from '@hunch/markets';
import type { Fixture, Verdict } from '@hunch/types';
import { Check, X } from 'lucide-react';
import { memo } from 'react';
import { Crest } from '@/components/crest';
import { PickPhoto } from '@/components/pick-photo';
import { cn } from '@/lib/cn';

type OptionButtonProps = {
  readonly option: MarketOption;
  readonly price: Price;
  /** The club this option is about: its crest is shown big, in place of a player photo. */
  readonly crest?: Fixture['home'] | undefined;
  readonly isPicked: boolean;
  readonly isLocked: boolean;
  /** Can't also happen with the other picks on this match: greyed out, not pickable. */
  readonly isBlocked: boolean;
  /** The match already has its five picks, and none of them is on this market. */
  readonly isFull: boolean;
  /** After full time: whether the picked option came in. */
  readonly verdict: Verdict;
  readonly onPick: (optionKey: string) => void;
  readonly className?: string;
  /** Two squads share a phone's width, so a player option is tighter and left-aligned. */
  readonly isPlayer?: boolean;
};

export const OptionButton = memo(
  ({
    option,
    price,
    crest,
    isPicked,
    isLocked,
    isBlocked,
    isFull,
    verdict,
    onPick,
    className,
    isPlayer = false,
  }: OptionButtonProps) => {
    const settled = isPicked && verdict !== null;
    return (
      <button
        type="button"
        aria-pressed={isPicked}
        aria-label={option.shortLabel ? `${option.label}, ${price.tag}, ${price.points} points` : undefined}
        disabled={isLocked || ((isBlocked || isFull) && !isPicked)}
        onClick={() => onPick(option.key)}
        className={cn(
          'inline-flex min-h-11 flex-auto items-center justify-center gap-2 rounded-lg border px-3 py-2 text-small font-medium transition-[background-color,border-color,transform] duration-150 ease-out active:scale-[0.97] disabled:cursor-default disabled:active:scale-100',
          isPicked
            ? 'border-pick bg-pick text-pick-ink'
            : 'border-line bg-canvas text-ink enabled:hover:border-pick',
          isPlayer && 'justify-start gap-1.5 px-2 text-left text-caption sm:text-small',
          // Closed: flat and borderless, so it reads as information rather than something to tap.
          isLocked && !isPicked && 'border-transparent bg-soft text-mute',
          isBlocked && !isPicked && 'border-dashed bg-soft text-mute opacity-45',
          isFull && !isPicked && !isLocked && 'opacity-60',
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
            className={cn('size-8 shrink-0', isLocked && !isPicked && 'opacity-50 grayscale')}
          />
        ) : option.photoUrl ? (
          <PickPhoto
            src={option.photoUrl}
            className={cn(
              isPlayer ? 'size-7 sm:size-8' : 'size-8',
              isLocked && !isPicked && 'opacity-50 grayscale',
            )}
          />
        ) : null}
        <span className="min-w-0 break-words">
          {option.shortLabel ?? option.label}
          <span
            className={cn(
              'block text-micro font-semibold tabular-nums',
              isPicked
                ? 'opacity-90'
                : !isLocked && (price.tag === 'Long shot' || price.tag === 'Bold')
                  ? 'text-pick'
                  : 'text-mute',
            )}
          >
            {`${price.tag} +${price.points}`}
          </span>
        </span>
        {settled ? <span className="sr-only">{verdict ? ', right' : ', wrong'}</span> : null}
      </button>
    );
  },
);
OptionButton.displayName = 'OptionButton';
