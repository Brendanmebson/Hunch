import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { DribbleGame } from '@/features/games/dribble-game';

export const metadata: Metadata = pageMetadata({
  title: 'Dribble run',
  description: 'Dribble past defenders. How far can you go?',
  index: false,
});

const Page = () => <DribbleGame />;

export default Page;
