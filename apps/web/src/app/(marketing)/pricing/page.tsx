import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { ClosingCta, PageHero, PAGE_HERO, Pricing } from '@/features/landing';

export const metadata: Metadata = pageMetadata({
  kind: 'pricing',
  title: 'Pricing',
  description: 'Hunch is free to play. Pro and Group plans add stats and extras. Coins never cash out.',
});

const PricingPage = () => (
  <>
    <PageHero title={PAGE_HERO.pricing.title} body={PAGE_HERO.pricing.body} />
    <Pricing />
    <ClosingCta />
  </>
);

export default PricingPage;
