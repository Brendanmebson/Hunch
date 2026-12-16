'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';
import { APP_TABS, isTabActive } from './tabs';

/** Thumb-reach tabs on phones. Sits above the home indicator. */
export const BottomTabBar = () => {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Sections"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pr-[max(env(safe-area-inset-right),0.75rem)] pb-(--bar-inset) pl-[max(env(safe-area-inset-left),0.75rem)] backdrop-blur-md lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {APP_TABS.map((tab) => {
          const active = isTabActive(tab, pathname);
          const Icon = tab.icon;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                data-tour={`tab-${tab.href.slice(1)}`}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex min-h-14 flex-col items-center justify-center gap-0.5 px-0.5 text-micro font-semibold transition-colors',
                  active ? 'text-pick' : 'text-mute',
                )}
              >
                {active ? (
                  <span aria-hidden="true" className="absolute top-0 h-0.5 w-8 rounded-full bg-pick" />
                ) : null}
                <Icon className="size-5" strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
                <span className="max-w-full truncate whitespace-nowrap">{tab.shortLabel ?? tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

/** Space at the bottom of the page so content clears the tab bar. */
export const BOTTOM_TAB_BAR_CLEARANCE = 'pb-[calc(3.5rem+var(--bar-inset))] lg:pb-0';
