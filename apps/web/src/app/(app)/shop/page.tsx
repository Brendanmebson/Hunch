import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { ShopScreen } from '@/features/shop/shop-screen';

export const metadata: Metadata = pageMetadata({
  title: 'Coins and Pro',
  description: 'Coins, Pro and Group plans for Hunch.',
  index: false,
});

const ShopPage = () => <ShopScreen />;

export default ShopPage;
