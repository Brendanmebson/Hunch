import type { Metadata } from 'next';
import { SeasonScreen } from '@/features/season/season-screen';

export const metadata: Metadata = { title: 'Season' };

const SeasonPage = () => <SeasonScreen />;

export default SeasonPage;
