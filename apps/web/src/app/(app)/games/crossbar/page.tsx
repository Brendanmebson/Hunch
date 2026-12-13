import type { Metadata } from 'next';
import { CrossbarGame } from '@/features/games/crossbar-game';

export const metadata: Metadata = { title: 'Crossbar challenge' };

const Page = () => <CrossbarGame />;

export default Page;
