/**
 * Countries Hunch prices for. Prices are monthly, in the local currency.
 * Nigeria's come from the prototype; the rest are placeholders until pricing is set.
 */
export const COUNTRY_CODES = ['NG', 'GH', 'KE', 'ZA', 'GB', 'US', 'DE', 'ES', 'FR', 'IT', 'INTL'] as const;

export type CountryCode = (typeof COUNTRY_CODES)[number];

export type Country = {
  readonly code: CountryCode;
  readonly name: string;
  /** BCP 47 locale for number and currency formatting. */
  readonly locale: string;
  readonly currency: string;
  readonly prices: { readonly pro: number; readonly group: number };
};

export const COUNTRIES: Readonly<Record<CountryCode, Country>> = {
  NG: { code: 'NG', name: 'Nigeria', locale: 'en-NG', currency: 'NGN', prices: { pro: 1500, group: 4000 } },
  GH: { code: 'GH', name: 'Ghana', locale: 'en-GH', currency: 'GHS', prices: { pro: 25, group: 65 } },
  KE: { code: 'KE', name: 'Kenya', locale: 'en-KE', currency: 'KES', prices: { pro: 200, group: 550 } },
  ZA: { code: 'ZA', name: 'South Africa', locale: 'en-ZA', currency: 'ZAR', prices: { pro: 35, group: 95 } },
  GB: {
    code: 'GB',
    name: 'United Kingdom',
    locale: 'en-GB',
    currency: 'GBP',
    prices: { pro: 2.49, group: 6.49 },
  },
  US: {
    code: 'US',
    name: 'United States',
    locale: 'en-US',
    currency: 'USD',
    prices: { pro: 2.99, group: 7.99 },
  },
  DE: { code: 'DE', name: 'Germany', locale: 'de-DE', currency: 'EUR', prices: { pro: 2.99, group: 7.99 } },
  ES: { code: 'ES', name: 'Spain', locale: 'es-ES', currency: 'EUR', prices: { pro: 2.99, group: 7.99 } },
  FR: { code: 'FR', name: 'France', locale: 'fr-FR', currency: 'EUR', prices: { pro: 2.99, group: 7.99 } },
  IT: { code: 'IT', name: 'Italy', locale: 'it-IT', currency: 'EUR', prices: { pro: 2.99, group: 7.99 } },
  INTL: {
    code: 'INTL',
    name: 'Somewhere else',
    locale: 'en-US',
    currency: 'USD',
    prices: { pro: 2.99, group: 7.99 },
  },
};

export const DEFAULT_COUNTRY: CountryCode = 'INTL';
export const COUNTRY_COOKIE = 'hunch-country';

export const isCountryCode = (value: unknown): value is CountryCode =>
  COUNTRY_CODES.some((code) => code === value);

/** "en-GB,en;q=0.9" → "GB": the region of the first language tag that has one. */
const regionFromAcceptLanguage = (header: string): string | undefined =>
  header
    .split(',')
    .map((part) => part.split(';')[0]?.trim().split('-')[1]?.toUpperCase())
    .find((region) => region !== undefined && region.length === 2);

type CountrySignals = {
  /** The visitor's own choice, from the country cookie. */
  readonly saved?: string | undefined;
  /** Two-letter country from the host's geo-IP header. */
  readonly ipCountry?: string | null | undefined;
  readonly acceptLanguage?: string | null | undefined;
};

/** A saved choice wins, then geo-IP, then the browser's language region, then "somewhere else". */
export const resolveCountryCode = ({ saved, ipCountry, acceptLanguage }: CountrySignals): CountryCode => {
  const candidates = [
    saved,
    ipCountry?.toUpperCase(),
    acceptLanguage ? regionFromAcceptLanguage(acceptLanguage) : undefined,
  ];
  return candidates.find(isCountryCode) ?? DEFAULT_COUNTRY;
};

/** Whole amounts show no decimals ("₦1,500"); others show two ("£2.49"). */
export const formatPrice = (country: Country, amount: number): string =>
  new Intl.NumberFormat(country.locale, {
    style: 'currency',
    currency: country.currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
