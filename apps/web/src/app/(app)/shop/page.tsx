import type { Metadata } from 'next';
import { ShopScreen } from '@/features/shop/shop-screen';

export const metadata: Metadata = { title: 'Coins and Pro' };

const ShopPage = () => <ShopScreen />;

export default ShopPage;
