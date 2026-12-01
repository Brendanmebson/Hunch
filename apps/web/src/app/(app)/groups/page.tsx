import type { Metadata } from 'next';
import { StagePlaceholder } from '@/features/app-shell';

export const metadata: Metadata = { title: 'Groups' };

const GroupsPage = () => <StagePlaceholder title="Groups" stage={5} />;

export default GroupsPage;
