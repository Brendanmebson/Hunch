'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';
import { APP_TABS, isTabActive } from './tabs';

/** Tabs in the header, from tablet width up. */
export const TabNav = () => {
  const pathname = usePathname();
  return (
    <nav aria-label="Sections" className="hidden items-center gap-1 md:flex">
      {APP_TABS.map((tab) => {
        const active = isTabActive(tab, pathname);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex min-h-11 items-center rounded-full px-4 text-small font-semibold transition-colors',
              active ? 'bg-contrast text-contrast-ink' : 'text-ink hover:bg-ink/5',
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
};
