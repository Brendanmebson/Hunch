import type { Metadata } from 'next';
import { StagePlaceholder } from '@/features/app-shell';

export const metadata: Metadata = { title: 'Season' };

const SeasonPage = () => <StagePlaceholder title="Season picks" stage={5} />;

export default SeasonPage;
