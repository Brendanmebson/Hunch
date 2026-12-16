import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { MissionsScreen } from '@/features/missions/missions-screen';

export const metadata: Metadata = pageMetadata({
  title: 'Missions and games',
  description: 'Quick missions and mini games that earn coins.',
  index: false,
});

const MissionsPage = () => <MissionsScreen />;

export default MissionsPage;
