import type { Metadata } from 'next';
import { FriendsScreen } from '@/features/people/friends-screen';

export const metadata: Metadata = { title: 'Messages' };

type ConversationPageProps = { readonly params: Promise<{ username: string }> };

const ConversationPage = async ({ params }: ConversationPageProps) => {
  const { username } = await params;
  return <FriendsScreen username={decodeURIComponent(username).toLowerCase()} />;
};

export default ConversationPage;
