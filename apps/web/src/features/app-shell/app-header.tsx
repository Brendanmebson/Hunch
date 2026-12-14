import Link from 'next/link';
import { HunchMark, HunchWordmark } from '@/components/hunch-mark';
import { AccountMenu } from './account-menu';
import { CoinBalance } from './coin-balance';
import { GroupSwitcher } from './group-switcher';
import { StreakBadge } from './streak-badge';
import { TabNav } from './tab-nav';

/** Logo, group, sections, streak, coins and account, in one sticky bar. */
export const AppHeader = () => (
  <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
    <div className="mx-auto flex h-16 max-w-[1320px] lg:h-[4.5rem] items-center gap-1.5 px-3 sm:gap-3 sm:px-6">
      <Link
        href="/today"
        aria-label="Hunch, today's matches"
        className="inline-flex min-h-11 shrink-0 items-center text-[1.375rem]"
      >
        <HunchMark className="size-7 sm:hidden" />
        <HunchWordmark className="hidden sm:inline-flex" />
      </Link>
      <GroupSwitcher className="min-w-0 flex-1 sm:flex-none" />
      <div className="mx-auto hidden lg:block">
        <TabNav />
      </div>
      <StreakBadge />
      <CoinBalance />
      <AccountMenu />
    </div>
  </header>
);
