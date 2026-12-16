import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { CareerPathGame } from '@/features/games/more/career-path-game';

export const metadata: Metadata = pageMetadata({
  title: 'Career path',
  description: 'Name the player from the clubs he played for.',
  index: false,
});

const Page = () => <CareerPathGame />;

export default Page;
