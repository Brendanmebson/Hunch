import { cookies, headers } from 'next/headers';
import { CountryProvider } from '@/components/country-provider';
import { MotionProvider } from '@/components/motion-provider';
import {
  Advantages,
  ClosingCta,
  Faq,
  Fixtures,
  GroupBanter,
  Hero,
  HowItWorks,
  LeagueStrip,
  Leagues,
  Markets,
  Pricing,
  Season,
  SiteFooter,
  SiteHeader,
} from '@/features/landing';
import { COUNTRY_COOKIE, resolveCountryCode, type CountryCode } from '@/lib/countries';

/** The visitor's country: their saved pick, else the host's geo-IP header, else their browser language. */
const detectCountry = async (): Promise<CountryCode> => {
  const [cookieStore, headerList] = await Promise.all([cookies(), headers()]);
  return resolveCountryCode({
    saved: cookieStore.get(COUNTRY_COOKIE)?.value,
    ipCountry: headerList.get('x-vercel-ip-country') ?? headerList.get('cf-ipcountry'),
    acceptLanguage: headerList.get('accept-language'),
  });
};

const LandingPage = async () => (
  <CountryProvider initialCode={await detectCountry()}>
    <MotionProvider>
      <a
        href="#main"
        className="sr-only rounded-md bg-contrast px-4 py-3 text-contrast-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">
        <Hero />
        <LeagueStrip />
        <Advantages />
        <HowItWorks />
        <Fixtures />
        <Markets />
        <Leagues />
        <GroupBanter />
        <Season />
        <Pricing />
        <Faq />
        <ClosingCta />
      </main>
      <SiteFooter />
    </MotionProvider>
  </CountryProvider>
);

export default LandingPage;
