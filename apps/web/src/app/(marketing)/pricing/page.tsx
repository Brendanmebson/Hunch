import type { Metadata } from 'next';
import { ClosingCta, PageHero, PAGE_HERO, Pricing } from '@/features/landing';

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Hunch is free to play. Pro and Group plans add stats and extras. Coins never cash out.',
};

const PricingPage = () => (
  <>
    <PageHero title={PAGE_HERO.pricing.title} body={PAGE_HERO.pricing.body} />
    <Pricing />
    <ClosingCta />
  </>
);

export default PricingPage;
