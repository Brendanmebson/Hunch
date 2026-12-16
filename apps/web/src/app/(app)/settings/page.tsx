import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { SettingsScreen } from '@/features/settings/settings-screen';

export const metadata: Metadata = pageMetadata({
  title: 'Settings',
  description: 'Your profile, notifications and plan.',
  index: false,
});

const SettingsPage = () => <SettingsScreen />;

export default SettingsPage;
