import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { OffsideGame } from '@/features/games/more/offside-game';

export const metadata: Metadata = pageMetadata({
  title: 'Offside',
  description: 'Ten passes. Offside or onside?',
  index: false,
});

const Page = () => <OffsideGame />;

export default Page;
