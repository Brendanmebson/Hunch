import type { Metadata } from 'next';
import { StagePlaceholder } from '@/features/app-shell';

export const metadata: Metadata = { title: 'Match' };

const MatchPage = () => <StagePlaceholder title="Match" stage={4} />;

export default MatchPage;
