import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { GroupsScreen } from '@/features/groups/groups-screen';

export const metadata: Metadata = pageMetadata({
  title: 'Groups',
  description: 'Your friend groups and who leads each table.',
  index: false,
});

const GroupsPage = () => <GroupsScreen />;

export default GroupsPage;
