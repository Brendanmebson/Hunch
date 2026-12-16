import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { SavesGame } from '@/features/games/saves-game';

export const metadata: Metadata = pageMetadata({
  title: 'Goalkeeper',
  description: 'Dive and save. How many can you stop?',
  index: false,
});

const Page = () => <SavesGame />;

export default Page;
