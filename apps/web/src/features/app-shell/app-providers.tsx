'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { Toaster } from 'sonner';
import { useLooks } from '@/features/looks/use-looks';
import { useSlipStore } from '@/features/slip/slip-store';
import { useActiveGroupStore } from '@/stores/active-group-store';
import { useSeasonPromptStore } from '@/features/season/season-prompt-store';
import { useChatReadStore } from '@/stores/chat-read-store';
import { RewardRevealHost } from '@/features/rewards/reward-reveal';
import { TopUpModal } from '@/features/shop/top-up-modal';
import { useKudosStore } from '@/features/kudos/kudos-store';
import { MotionProvider } from '@/components/motion-provider';
import { DataSourceProvider } from '@/lib/data/data-source-context';

const ONE_MINUTE = 60_000;

/** Puts the Retro crests look on the page root, where the crest styles pick it up. */
const LooksOnRoot = () => {
  const { retroCrests } = useLooks();
  useEffect(() => {
    if (retroCrests) document.documentElement.dataset.crests = 'retro';
    else delete document.documentElement.dataset.crests;
  }, [retroCrests]);
  return null;
};

export const AppProviders = ({ children }: { readonly children: ReactNode }) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: ONE_MINUTE, refetchOnWindowFocus: false } },
      }),
  );
  useEffect(() => {
    void useActiveGroupStore.persist.rehydrate();
    void useSlipStore.persist.rehydrate();
    void useChatReadStore.persist.rehydrate();
    void useSeasonPromptStore.persist.rehydrate();
    void useKudosStore.persist.rehydrate();
  }, []);
  return (
    <QueryClientProvider client={queryClient}>
      <DataSourceProvider>
        <LooksOnRoot />
        <MotionProvider>{children}</MotionProvider>
        <RewardRevealHost />
        <TopUpModal />
        <Toaster position="top-center" richColors={false} toastOptions={{ className: 'font-sans' }} />
      </DataSourceProvider>
    </QueryClientProvider>
  );
};
