import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { ClosingCta, Faq, PageHero, PAGE_HERO } from '@/features/landing';

export const metadata: Metadata = pageMetadata({
  kind: 'faq',
  title: 'FAQ',
  description: 'Answers about picks, locks, groups, coins and Pro.',
});

const FaqPage = () => (
  <>
    <PageHero title={PAGE_HERO.faq.title} body={PAGE_HERO.faq.body} />
    <Faq />
    <ClosingCta />
  </>
);

export default FaqPage;
