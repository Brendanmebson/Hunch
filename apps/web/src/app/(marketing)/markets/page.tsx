import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { ClosingCta, Fixtures, Markets, PageHero, PAGE_HERO } from '@/features/landing';

export const metadata: Metadata = pageMetadata({
  kind: 'markets',
  title: 'Markets',
  description:
    'Result, goals, scorers, corners and cards. Five picks a match, with no stakes.',
});

const MarketsPage = () => (
  <>
    <PageHero title={PAGE_HERO.markets.title} body={PAGE_HERO.markets.body} />
    <Markets />
    <Fixtures />
    <ClosingCta />
  </>
);

export default MarketsPage;
