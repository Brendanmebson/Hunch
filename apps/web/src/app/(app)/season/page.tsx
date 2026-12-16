import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { SeasonScreen } from '@/features/season/season-screen';

export const metadata: Metadata = pageMetadata({
  title: 'Season',
  description: 'The season so far: points, streaks and rank.',
  index: false,
});

const SeasonPage = () => <SeasonScreen />;

export default SeasonPage;
