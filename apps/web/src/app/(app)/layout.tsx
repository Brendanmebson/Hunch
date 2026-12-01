import type { ReactNode } from 'react';
import { AppHeader, AppProviders, BOTTOM_TAB_BAR_CLEARANCE, BottomTabBar } from '@/features/app-shell';

const AppLayout = ({ children }: { readonly children: ReactNode }) => (
  <AppProviders>
    <a
      href="#main"
      className="sr-only rounded-md bg-contrast px-4 py-3 text-contrast-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
    >
      Skip to content
    </a>
    <AppHeader />
    <main id="main" className={BOTTOM_TAB_BAR_CLEARANCE}>
      {children}
    </main>
    <BottomTabBar />
  </AppProviders>
);

export default AppLayout;
