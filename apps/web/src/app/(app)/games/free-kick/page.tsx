import type { Metadata } from 'next';
import { FreeKickGame } from '@/features/games/free-kick-game';

export const metadata: Metadata = { title: 'Free kick' };

const Page = () => <FreeKickGame />;

export default Page;
