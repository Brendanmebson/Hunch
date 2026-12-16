import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { CrossbarGame } from '@/features/games/crossbar-game';

export const metadata: Metadata = pageMetadata({
  title: 'Crossbar challenge',
  description: 'Hit the crossbar. Beat your friends.',
  index: false,
});

const Page = () => <CrossbarGame />;

export default Page;
