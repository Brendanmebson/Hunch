import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { FootballWordGame } from '@/features/games/more/football-word-game';

export const metadata: Metadata = pageMetadata({
  title: 'Football word',
  description: 'One five letter football word a day. Six tries.',
  index: false,
});

const Page = () => <FootballWordGame />;

export default Page;
