import type { Metadata } from 'next';
import { KeepyUpsGame } from '@/features/games/keepy-ups-game';

export const metadata: Metadata = { title: 'Keepy-ups' };

const KeepyUpsPage = () => <KeepyUpsGame />;

export default KeepyUpsPage;
