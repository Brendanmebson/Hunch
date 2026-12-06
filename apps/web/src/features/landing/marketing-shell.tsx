import { cookies, headers } from 'next/headers';
import type { ReactNode } from 'react';
import { CountryProvider } from '@/components/country-provider';
import { MotionProvider } from '@/components/motion-provider';
import { COUNTRY_COOKIE, resolveCountryCode, type CountryCode } from '@/lib/countries';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

/** The visitor's country: their saved pick, else the host's geo-IP header, else their browser language. */
const detectCountry = async (): Promise<CountryCode> => {
  const [cookieStore, headerList] = await Promise.all([cookies(), headers()]);
  return resolveCountryCode({
    saved: cookieStore.get(COUNTRY_COOKIE)?.value,
    ipCountry: headerList.get('x-vercel-ip-country') ?? headerList.get('cf-ipcountry'),
    acceptLanguage: headerList.get('accept-language'),
  });
};

type MarketingShellProps = { readonly children: ReactNode };

/** The header, footer and country choice shared by every marketing page. */
export const MarketingShell = async ({ children }: MarketingShellProps) => (
  <CountryProvider initialCode={await detectCountry()}>
    <MotionProvider>
      <a
        href="#main"
        className="sr-only rounded-md bg-contrast px-4 py-3 text-contrast-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </MotionProvider>
  </CountryProvider>
);
