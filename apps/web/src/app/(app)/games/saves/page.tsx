import type { Metadata } from 'next';
import { SavesGame } from '@/features/games/saves-game';

export const metadata: Metadata = { title: 'Goalkeeper' };

const Page = () => <SavesGame />;

export default Page;
