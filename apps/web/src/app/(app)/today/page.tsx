import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { Suspense } from 'react';
import { TodayScreen } from '@/features/today/today-screen';

export const metadata: Metadata = pageMetadata({
  title: 'Today',
  description: 'Every match today. Call them before kick-off.',
  index: false,
});

const TodayPage = () => (
  <Suspense>
    <TodayScreen />
  </Suspense>
);

export default TodayPage;
