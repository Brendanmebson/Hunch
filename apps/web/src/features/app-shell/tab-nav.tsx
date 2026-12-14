'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';
import { APP_TABS, isTabActive } from './tabs';

/** Tabs in the header, from tablet width up. */
export const TabNav = () => {
  const pathname = usePathname();
  return (
    <nav aria-label="Sections" className="hidden items-center gap-1 lg:flex lg:gap-1.5">
      {APP_TABS.map((tab) => {
        const active = isTabActive(tab, pathname);
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            data-tour={`tab-${tab.href.slice(1)}`}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-small font-semibold transition-colors lg:min-h-12 lg:text-body xl:px-5',
              active ? 'bg-contrast text-contrast-ink' : 'text-ink hover:bg-ink/5',
            )}
          >
            <Icon aria-hidden="true" className="hidden size-5 xl:block" strokeWidth={active ? 2.4 : 2} />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
};
