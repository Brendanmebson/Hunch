import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LeaguesScreen } from '@/features/leagues/leagues-screen';

export const metadata: Metadata = { title: 'Leagues' };

/** The chosen league lives in the URL (?league=39), which needs a Suspense boundary to read. */
const LeaguesPage = () => (
  <Suspense>
    <LeaguesScreen />
  </Suspense>
);

export default LeaguesPage;
