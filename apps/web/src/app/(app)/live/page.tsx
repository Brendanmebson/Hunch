import type { Metadata } from 'next';
import { LiveScreen } from '@/features/live/live-screen';

export const metadata: Metadata = { title: 'Live' };

const LivePage = () => <LiveScreen />;

export default LivePage;
