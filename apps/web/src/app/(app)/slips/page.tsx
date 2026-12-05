import type { Metadata } from 'next';
import { SlipsScreen } from '@/features/slips/slips-screen';

export const metadata: Metadata = { title: 'Hunch Slips' };

const SlipsPage = () => <SlipsScreen />;

export default SlipsPage;
