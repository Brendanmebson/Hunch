'use client';

import { STREAK_REPAIR_PRICE } from '@hunch/scoring';
import { Flame } from 'lucide-react';
import { toast } from 'sonner';
import { CoinIcon } from '@/components/coin-icon';
import { Button } from '@/components/ui/button';
import { shopErrorMessage } from '@/features/shop/shop-copy';
import { useOpenTopUp } from '@/features/shop/top-up-store';
import { useCoinBalanceQuery, useRepairableStreakQuery, useRepairStreakMutation } from '@/lib/data/queries';

/** Shown for a day or two after a streak breaks: win it back for coins, or let it go. Never nags. */
export const StreakRepairCard = () => {
  const { data: broken } = useRepairableStreakQuery();
  const { data: balance } = useCoinBalanceQuery();
  const repair = useRepairStreakMutation();
  const openTopUp = useOpenTopUp();
  if (!broken) return null;
  const canAfford = balance === undefined || balance >= STREAK_REPAIR_PRICE;
  return (
    <section
      aria-label="Repair your streak"
      className="mb-3 flex flex-wrap items-center gap-3 rounded-xl border-2 border-referee-deep bg-referee/20 p-4"
    >
      <Flame aria-hidden="true" className="size-8 shrink-0 text-[#e8590c]" />
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-title font-bold">Your {broken.days}-day streak broke</h2>
        <p className="text-small text-mute">
          Win it back and it carries on from {broken.days + 1}. Or let it go and start again from 1: no harm
          done.
        </p>
      </div>
      <Button
        disabled={repair.isPending}
        onClick={() =>
          !canAfford
            ? openTopUp(STREAK_REPAIR_PRICE - (balance ?? 0))
            : repair.mutate(undefined, {
                onSuccess: (days) => toast.success(`Streak restored: ${days} days`),
                onError: (error) => toast.error(shopErrorMessage(error)),
              })
        }
      >
        <CoinIcon className="size-4" />
        Repair for {STREAK_REPAIR_PRICE}
      </Button>
    </section>
  );
};
