import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { HomeScreen } from '@/features/home/home-screen';

export const metadata: Metadata = pageMetadata({
  title: 'Home',
  description: 'Your next calls, your groups and your streak.',
  index: false,
});

const HomePage = () => <HomeScreen />;

export default HomePage;
