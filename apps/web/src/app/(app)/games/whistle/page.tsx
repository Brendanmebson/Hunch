import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { WhistleGame } from '@/features/games/more/whistle-game';

export const metadata: Metadata = pageMetadata({
  title: 'Whistle',
  description: 'Tap the moment the referee blows. How quick are you?',
  index: false,
});

const Page = () => <WhistleGame />;

export default Page;
