import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { CrestMatchGame } from '@/features/games/more/crest-match-game';

export const metadata: Metadata = pageMetadata({
  title: 'Crest match',
  description: 'Match the club badges in as few moves as you can.',
  index: false,
});

const Page = () => <CrestMatchGame />;

export default Page;
