import type { ReactNode } from 'react';
import { AppHeader, AppProviders, BOTTOM_TAB_BAR_CLEARANCE, BottomTabBar } from '@/features/app-shell';
import { RequireUsername } from '@/features/app-shell/require-username';
import { ReminderPrompt } from '@/features/settings/reminder-prompt';
import { HunchSlip } from '@/features/slip';
import { AppTour } from '@/features/tour/app-tour';

const AppLayout = ({ children }: { readonly children: ReactNode }) => (
  <AppProviders>
    <RequireUsername />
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
    <HunchSlip />
    <ReminderPrompt />
    <AppTour />
  </AppProviders>
);

export default AppLayout;
