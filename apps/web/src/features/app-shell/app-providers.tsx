'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { useActiveGroupStore } from '@/stores/active-group-store';
import { MotionProvider } from '@/components/motion-provider';
import { DataSourceProvider } from '@/lib/data/data-source-context';

const ONE_MINUTE = 60_000;

export const AppProviders = ({ children }: { readonly children: ReactNode }) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: ONE_MINUTE, refetchOnWindowFocus: false } },
      }),
  );
  useEffect(() => {
    void useActiveGroupStore.persist.rehydrate();
  }, []);
  return (
    <QueryClientProvider client={queryClient}>
      <DataSourceProvider>
        <MotionProvider>{children}</MotionProvider>
      </DataSourceProvider>
    </QueryClientProvider>
  );
};
