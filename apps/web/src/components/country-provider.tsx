'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { COUNTRIES, COUNTRY_COOKIE, type Country, type CountryCode } from '@/lib/countries';

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

type CountryContextValue = {
  readonly country: Country;
  readonly setCountry: (code: CountryCode) => void;
};

const CountryContext = createContext<CountryContextValue | null>(null);

type CountryProviderProps = { readonly initialCode: CountryCode; readonly children: ReactNode };

/** Holds the visitor's country. The server picks the first one; a choice is saved in a cookie for next time. */
export const CountryProvider = ({ initialCode, children }: CountryProviderProps) => {
  const [code, setCode] = useState(initialCode);

  const setCountry = useCallback((next: CountryCode) => {
    setCode(next);
    document.cookie = `${COUNTRY_COOKIE}=${next}; path=/; max-age=${ONE_YEAR_IN_SECONDS}; samesite=lax`;
  }, []);

  const value = useMemo(() => ({ country: COUNTRIES[code], setCountry }), [code, setCountry]);
  return <CountryContext.Provider value={value}>{children}</CountryContext.Provider>;
};

export const useCountry = (): CountryContextValue => {
  const value = useContext(CountryContext);
  if (value === null) throw new Error('useCountry must be used inside <CountryProvider>.');
  return value;
};
