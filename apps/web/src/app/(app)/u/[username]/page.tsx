import type { Metadata } from 'next';
import { PlayerScreen } from '@/features/people/player-screen';

type PlayerPageProps = { readonly params: Promise<{ username: string }> };

export const generateMetadata = async ({ params }: PlayerPageProps): Promise<Metadata> => {
  const { username } = await params;
  return { title: `@${decodeURIComponent(username).toLowerCase()}` };
};

const PlayerPage = async ({ params }: PlayerPageProps) => {
  const { username } = await params;
  return <PlayerScreen username={decodeURIComponent(username).toLowerCase()} />;
};

export default PlayerPage;
