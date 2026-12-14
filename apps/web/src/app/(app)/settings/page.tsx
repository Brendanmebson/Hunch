import type { Metadata } from 'next';
import { SettingsScreen } from '@/features/settings/settings-screen';

export const metadata: Metadata = { title: 'Settings' };

const SettingsPage = () => <SettingsScreen />;

export default SettingsPage;
