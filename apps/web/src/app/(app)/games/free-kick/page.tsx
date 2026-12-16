import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { FreeKickGame } from '@/features/games/free-kick-game';

export const metadata: Metadata = pageMetadata({
  title: 'Free kick',
  description: 'Bend it over the wall. Beat your friends.',
  index: false,
});

const Page = () => <FreeKickGame />;

export default Page;
