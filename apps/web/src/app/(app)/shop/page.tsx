import type { Metadata } from 'next';
import { StagePlaceholder } from '@/features/app-shell';

export const metadata: Metadata = { title: 'Coins and Pro' };

const ShopPage = () => <StagePlaceholder title="Coins and Pro" stage={6} />;

export default ShopPage;
