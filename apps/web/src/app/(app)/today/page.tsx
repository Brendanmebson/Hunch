import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TodayScreen } from '@/features/today/today-screen';

export const metadata: Metadata = { title: 'Today' };

const TodayPage = () => (
  <Suspense>
    <TodayScreen />
  </Suspense>
);

export default TodayPage;
