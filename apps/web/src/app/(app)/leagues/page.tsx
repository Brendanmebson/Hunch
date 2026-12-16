import type { Metadata } from 'next';
import { LeaguesScreen } from '@/features/leagues/leagues-screen';
import { pageMetadata } from '@/features/share/page-metadata';

export const metadata: Metadata = pageMetadata({
  title: 'Leagues & Cups',
  description: 'League tables and how far every cup has got, country by country.',
  index: false,
});

const LeaguesPage = () => <LeaguesScreen />;

export default LeaguesPage;
