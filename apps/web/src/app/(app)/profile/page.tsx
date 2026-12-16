import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { ProfileScreen } from '@/features/profile/profile-screen';

export const metadata: Metadata = pageMetadata({
  title: 'Your profile',
  description: 'Your record, badges and player card.',
  index: false,
});

const ProfilePage = () => <ProfileScreen />;

export default ProfilePage;
