import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { ScrambledGame } from '@/features/games/more/scrambled-game';

export const metadata: Metadata = pageMetadata({
  title: 'Scrambled',
  description: 'Unscramble the surnames of five footballers.',
  index: false,
});

const Page = () => <ScrambledGame />;

export default Page;
