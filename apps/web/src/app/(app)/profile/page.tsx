import type { Metadata } from 'next';
import { ProfileScreen } from '@/features/profile/profile-screen';

export const metadata: Metadata = { title: 'Your profile' };

const ProfilePage = () => <ProfileScreen />;

export default ProfilePage;
