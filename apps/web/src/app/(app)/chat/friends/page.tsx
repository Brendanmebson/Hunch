import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { FriendsScreen } from '@/features/people/friends-screen';

export const metadata: Metadata = pageMetadata({
  title: 'Friends',
  description: 'Your Hunch friends.',
  index: false,
});

const FriendsPage = () => <FriendsScreen />;

export default FriendsPage;
