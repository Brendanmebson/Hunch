import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { KeepyUpsGame } from '@/features/games/keepy-ups-game';

export const metadata: Metadata = pageMetadata({
  title: 'Keepy-ups',
  description: 'How many keepy-ups can you get? Beat your friends.',
  index: false,
});

const KeepyUpsPage = () => <KeepyUpsGame />;

export default KeepyUpsPage;
