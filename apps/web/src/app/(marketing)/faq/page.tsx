import type { Metadata } from 'next';
import { ClosingCta, Faq, PageHero, PAGE_HERO } from '@/features/landing';

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'Answers about picks, locks, groups, coins and Pro.',
};

const FaqPage = () => (
  <>
    <PageHero title={PAGE_HERO.faq.title} body={PAGE_HERO.faq.body} />
    <Faq />
    <ClosingCta />
  </>
);

export default FaqPage;
