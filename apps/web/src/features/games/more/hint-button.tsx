'use client';

import { GAME_HINT_PRICE, type GameId } from '@hunch/scoring';
import { InsufficientCoinsError } from '@hunch/supabase';
import { Lightbulb } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { CoinIcon } from '@/components/coin-icon';
import { cn } from '@/lib/cn';
import { useOpenTopUp } from '@/features/shop/top-up-store';
import { useBuyGameHintMutation, useCoinBalanceQuery } from '@/lib/data/queries';

const CONFIRM_MS = 4000;

/**
 * Buys a hint with coins. The first tap asks, the second pays, so a stray tap never spends them.
 * `onBought` runs once the coins are gone: show the hint then.
 */
export const HintButton = ({
  game,
  label = 'Hint',
  isDisabled,
  onBought,
  className,
}: {
  readonly game: GameId;
  readonly label?: string;
  readonly isDisabled?: boolean;
  readonly onBought: () => void;
  readonly className?: string;
}) => {
  const [isArmed, setArmed] = useState(false);
  const { mutate, isPending } = useBuyGameHintMutation();
  const { data: balance = 0 } = useCoinBalanceQuery();
  const openTopUp = useOpenTopUp();
  useEffect(() => {
    if (!isArmed) return;
    const timer = window.setTimeout(() => setArmed(false), CONFIRM_MS);
    return () => window.clearTimeout(timer);
  }, [isArmed]);

  const press = () => {
    if (balance < GAME_HINT_PRICE) return openTopUp(GAME_HINT_PRICE - balance);
    if (!isArmed) return setArmed(true);
    setArmed(false);
    mutate(game, {
      onSuccess: onBought,
      onError: (error) =>
        toast.error(
          error instanceof InsufficientCoinsError
            ? `Not enough coins. A hint costs ${GAME_HINT_PRICE}.`
            : 'Couldn’t buy that hint. Try again.',
        ),
    });
  };

  return (
    <button
      type="button"
      disabled={isDisabled || isPending}
      onClick={press}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-small font-semibold enabled:hover:border-referee disabled:opacity-50',
        isArmed ? 'border-referee bg-referee text-referee-ink' : 'border-line bg-surface',
        className,
      )}
    >
      <Lightbulb aria-hidden="true" className="size-4" />
      {isArmed ? `Spend ${GAME_HINT_PRICE} coins?` : label}
      <span className="inline-flex items-center gap-1 tabular-nums">
        <CoinIcon className="size-4" />
        {GAME_HINT_PRICE}
      </span>
    </button>
  );
};
