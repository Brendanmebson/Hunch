import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { MysteryPlayerGame } from '@/features/games/more/mystery-player-game';

export const metadata: Metadata = pageMetadata({
  title: 'Mystery player',
  description: 'Guess the mystery footballer in eight tries. A new one every day.',
  index: false,
});

const Page = () => <MysteryPlayerGame />;

export default Page;
