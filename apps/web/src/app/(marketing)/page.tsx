import {
  Advantages,
  AppOverview,
  ClosingCta,
  Divisions,
  Faq,
  Fixtures,
  Games,
  GroupBanter,
  GroupPerks,
  Hero,
  HowItWorks,
  LeagueStrip,
  Leagues,
  Markets,
  Pricing,
  Season,
  ShareInvite,
  Stickers,
  YourPlayer,
} from '@/features/landing';

const LandingPage = () => (
  <>
    <Hero />
    <LeagueStrip />
    <Advantages />
    <AppOverview />
    <HowItWorks />
    <Fixtures />
    <Markets />
    <Games />
    <Leagues />
    <Divisions />
    <GroupBanter />
    <GroupPerks />
    <Stickers />
    <ShareInvite />
    <YourPlayer />
    <Season />
    <Pricing />
    <Faq />
    <ClosingCta />
  </>
);

export default LandingPage;
