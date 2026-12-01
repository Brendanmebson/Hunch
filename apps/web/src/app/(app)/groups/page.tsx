import type { Metadata } from 'next';
import { GroupsScreen } from '@/features/groups/groups-screen';

export const metadata: Metadata = { title: 'Groups' };

const GroupsPage = () => <GroupsScreen />;

export default GroupsPage;
