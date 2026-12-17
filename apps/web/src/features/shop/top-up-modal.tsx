'use client';

import { COIN_PACKS, coinPackBonusPercent } from '@hunch/scoring';
import { useState } from 'react';
import { toast } from 'sonner';
import { CoinIcon } from '@/components/coin-icon';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { cn } from '@/lib/cn';
import { useCoinBalanceQuery, usePurchaseMutation } from '@/lib/data/queries';
import { paymentsAreDemo } from '@/lib/payments/start-purchase';
import { coinCount, formatNaira, shopErrorMessage } from './shop-copy';
import { useTopUpStore } from './top-up-store';

/**
 * Quick-buy coins, shown over the current screen so nothing the player was doing is lost.
 * Mounted once (see AppProviders); open it with useOpenTopUp.
 */
export const TopUpModal = () => {
  const needed = useTopUpStore((state) => state.needed);
  const close = useTopUpStore((state) => state.close);
  const { data: balance } = useCoinBalanceQuery();
  const purchase = usePurchaseMutation();
  /** Set once the browser is heading to Paystack, so a second tap can't start a second checkout. */
  const [isLeaving, setIsLeaving] = useState(false);
  if (needed === null) return null;

  const isBusy = purchase.isPending || isLeaving;
  /** The smallest pack that covers the shortfall, so the obvious choice is marked. */
  const bestFit = COIN_PACKS.find((pack) => pack.coins >= needed);

  const buy = (packId: string, coins: number) =>
    purchase.mutate(
      { kind: 'coin_pack', packId },
      {
        onSuccess: (result) => {
          if (result === 'redirecting') return setIsLeaving(true);
          toast.success(`Added ${coinCount.format(coins)} coins${paymentsAreDemo ? ' (demo)' : ''}`);
          close();
        },
        onError: (error) => toast.error(shopErrorMessage(error)),
      },
    );

  return (
    <Modal
      open
      onOpenChange={(open) => (open ? undefined : close())}
      title={needed > 0 ? `You need ${coinCount.format(needed)} more coins` : 'Top up coins'}
      description={
        balance === undefined
          ? 'Pick a pack. You stay right where you are.'
          : `You have ${coinCount.format(balance)}. Pick a pack and carry on where you left off.`
      }
    >
      <ul className="grid gap-2">
        {COIN_PACKS.map((pack) => {
          const bonus = coinPackBonusPercent(pack.coins, pack.priceNaira);
          const isBest = pack.id === bestFit?.id;
          return (
            <li key={pack.id}>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => buy(pack.id, pack.coins)}
                aria-label={`Buy ${coinCount.format(pack.coins)} coins for ${formatNaira(pack.priceNaira)}`}
                className={cn(
                  'flex min-h-14 w-full items-center gap-3 rounded-lg border bg-surface px-3.5 py-2 text-left enabled:hover:border-referee disabled:opacity-50',
                  isBest ? 'border-2 border-referee' : 'border-line',
                )}
              >
                <CoinIcon className="size-6 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-title font-bold tabular-nums">
                    {coinCount.format(pack.coins)} coins
                  </span>
                  <span className="block text-caption text-mute">
                    {isBest ? 'Covers it' : bonus > 0 ? `${bonus}% more per naira` : 'Smallest pack'}
                  </span>
                </span>
                <span className="font-semibold tabular-nums">{formatNaira(pack.priceNaira)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-caption text-mute">
        {paymentsAreDemo
          ? 'Demo only: no real money moves.'
          : 'Paying opens Paystack and leaves this page, so anything you haven’t saved won’t be kept.'}
      </p>
      <Button variant="ghost" className="mt-2 w-full" onClick={close}>
        Not now
      </Button>
    </Modal>
  );
};
