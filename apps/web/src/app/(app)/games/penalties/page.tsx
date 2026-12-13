import type { Metadata } from 'next';
import { PenaltyGame } from '@/features/games/penalty-game';

export const metadata: Metadata = { title: 'Penalty shootout' };

const PenaltiesPage = () => <PenaltyGame />;

export default PenaltiesPage;
