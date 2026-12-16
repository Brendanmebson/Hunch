import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { VarGame } from '@/features/games/more/var-game';

export const metadata: Metadata = pageMetadata({
  title: 'VAR',
  description: 'Watch the play, then allow or disallow the goal in five seconds.',
  index: false,
});

const Page = () => <VarGame />;

export default Page;
