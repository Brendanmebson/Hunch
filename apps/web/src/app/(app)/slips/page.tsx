import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { SlipsScreen } from '@/features/slips/slips-screen';

export const metadata: Metadata = pageMetadata({
  title: 'Hunch Slips',
  description: 'Build a slip of calls and share it with your group.',
  index: false,
});

const SlipsPage = () => <SlipsScreen />;

export default SlipsPage;
