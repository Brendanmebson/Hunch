import type { Metadata } from 'next';
import { ClosingCta, Fixtures, Markets, PageHero, PAGE_HERO } from '@/features/landing';

export const metadata: Metadata = {
  title: 'Markets',
  description:
    'Result, goals, scorers, corners and cards. Pick as many markets as you like, with no odds and no stakes.',
};

const MarketsPage = () => (
  <>
    <PageHero title={PAGE_HERO.markets.title} body={PAGE_HERO.markets.body} />
    <Markets />
    <Fixtures />
    <ClosingCta />
  </>
);

export default MarketsPage;
