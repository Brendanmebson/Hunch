import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { PlayerScreen } from '@/features/people/player-screen';

type PlayerPageProps = { readonly params: Promise<{ username: string }> };

export const generateMetadata = async ({ params }: PlayerPageProps): Promise<Metadata> => {
  const { username } = await params;
  const handle = `@${decodeURIComponent(username).toLowerCase()}`;
  return pageMetadata({
    title: handle,
    description: `${handle} is calling every match on Hunch. Think you can beat them?`,
    badge: 'Player',
    index: false,
  });
};

const PlayerPage = async ({ params }: PlayerPageProps) => {
  const { username } = await params;
  return <PlayerScreen username={decodeURIComponent(username).toLowerCase()} />;
};

export default PlayerPage;
