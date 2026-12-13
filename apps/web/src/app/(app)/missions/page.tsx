import type { Metadata } from 'next';
import { MissionsScreen } from '@/features/missions/missions-screen';

export const metadata: Metadata = { title: 'Missions and games' };

const MissionsPage = () => <MissionsScreen />;

export default MissionsPage;
