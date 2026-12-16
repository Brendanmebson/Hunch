import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { LiveScreen } from '@/features/live/live-screen';

export const metadata: Metadata = pageMetadata({
  title: 'Live',
  description: 'Live matches and your calls as they land.',
  index: false,
});

const LivePage = () => <LiveScreen />;

export default LivePage;
