import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import {
  ClosingCta,
  Games,
  GroupBanter,
  HowItWorks,
  PageHero,
  PAGE_HERO,
  ShareInvite,
} from '@/features/landing';

export const metadata: Metadata = pageMetadata({
  kind: 'how',
  title: 'How it works',
  description: 'Make your calls before kick-off, score at full time, and settle the table with your group.',
});

const HowItWorksPage = () => (
  <>
    <PageHero title={PAGE_HERO.howItWorks.title} body={PAGE_HERO.howItWorks.body} />
    <HowItWorks />
    <GroupBanter />
    <Games />
    <ShareInvite />
    <ClosingCta />
  </>
);

export default HowItWorksPage;
