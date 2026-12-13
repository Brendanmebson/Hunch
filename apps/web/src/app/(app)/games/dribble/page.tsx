import type { Metadata } from 'next';
import { DribbleGame } from '@/features/games/dribble-game';

export const metadata: Metadata = { title: 'Dribble run' };

const Page = () => <DribbleGame />;

export default Page;
