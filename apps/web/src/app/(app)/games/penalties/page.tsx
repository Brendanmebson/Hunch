import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { PenaltyGame } from '@/features/games/penalty-game';

export const metadata: Metadata = pageMetadata({
  title: 'Penalty shootout',
  description: 'Take the spot kick. Beat your friends.',
  index: false,
});

const PenaltiesPage = () => <PenaltyGame />;

export default PenaltiesPage;
