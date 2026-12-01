import type { Metadata } from 'next';
import { StagePlaceholder } from '@/features/app-shell';

export const metadata: Metadata = { title: 'Today' };

const TodayPage = () => <StagePlaceholder title="Today's calls" stage={4} />;

export default TodayPage;
