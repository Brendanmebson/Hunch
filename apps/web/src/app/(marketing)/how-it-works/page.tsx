import type { Metadata } from 'next';
import { ClosingCta, GroupBanter, HowItWorks, PageHero, PAGE_HERO } from '@/features/landing';

export const metadata: Metadata = {
  title: 'How it works',
  description: 'Make your calls before kick-off, score at full time, and settle the table with your group.',
};

const HowItWorksPage = () => (
  <>
    <PageHero title={PAGE_HERO.howItWorks.title} body={PAGE_HERO.howItWorks.body} />
    <HowItWorks />
    <GroupBanter />
    <ClosingCta />
  </>
);

export default HowItWorksPage;
