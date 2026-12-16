'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { CoinIcon } from '@/components/coin-icon';
import { cn } from '@/lib/cn';
import { useCoinBalanceQuery } from '@/lib/data/queries';

const coinFormat = new Intl.NumberFormat('en-NG');

/** The coin balance, read from the ledger. Tapping it opens the shop. */
export const CoinBalance = () => {
  const { data: balance } = useCoinBalanceQuery();
  const inShop = usePathname().startsWith('/shop');
  const previous = useRef<number | undefined>(undefined);
  const [pops, setPops] = useState(0);

  // The coin pops when the balance goes up, so a reward is felt even without the reveal.
  useEffect(() => {
    if (balance === undefined) return;
    if (previous.current !== undefined && balance > previous.current) setPops((count) => count + 1);
    previous.current = balance;
  }, [balance]);

  return (
    <Link
      href="/shop"
      data-tour="top-coins"
      aria-current={inShop ? 'page' : undefined}
      aria-label={
        balance === undefined ? 'Coins and shop' : `${coinFormat.format(balance)} coins. Open the shop`
      }
      className={cn(
        'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border bg-surface py-1 pr-3.5 pl-1.5 text-small font-bold tabular-nums transition-colors hover:bg-soft',
        inShop ? 'border-referee-deep' : 'border-line',
      )}
    >
      <span key={pops} className={cn('inline-flex', pops > 0 && 'animate-flame-light')}>
        <CoinIcon />
      </span>
      {balance === undefined ? (
        <span className="h-4 w-8 animate-pulse rounded bg-soft" />
      ) : (
        coinFormat.format(balance)
      )}
    </Link>
  );
};
