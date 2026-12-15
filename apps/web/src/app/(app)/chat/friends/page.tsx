import type { Metadata } from 'next';
import { FriendsScreen } from '@/features/people/friends-screen';

export const metadata: Metadata = { title: 'Friends' };

const FriendsPage = () => <FriendsScreen />;

export default FriendsPage;
