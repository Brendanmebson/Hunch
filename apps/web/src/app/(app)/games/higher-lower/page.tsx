import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { HigherLowerGame } from '@/features/games/more/higher-lower-game';

export const metadata: Metadata = pageMetadata({
  title: 'Higher or lower',
  description: 'Stadiums and clubs. Which one wins? Keep the streak going.',
  index: false,
});

const Page = () => <HigherLowerGame />;

export default Page;
