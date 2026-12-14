'use client';

import { useSyncExternalStore } from 'react';
import { COUNTRY_COOKIE } from '@/lib/countries';
import { STICKER_LANGUAGES, type StickerLanguage } from './words';

const STORE_KEY = 'hunch-sticker-language';

const isStickerLanguage = (value: unknown): value is StickerLanguage =>
  STICKER_LANGUAGES.some((language) => language === value);

/**
 * The first of the phone's languages that stickers come in. In Nigeria, English
 * readers get Pidgin; everywhere else they get plain English.
 */
export const languageFor = (preferred: readonly string[], isInNigeria: boolean): StickerLanguage => {
  const language = preferred.map((tag) => tag.toLowerCase().split('-')[0]).find(isStickerLanguage) ?? 'en';
  return language === 'en' && isInNigeria ? 'pcm' : language;
};

/** The country picked on the site, or failing that the one the phone's clock is set to. */
const isInNigeria = (): boolean => {
  const picked = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${COUNTRY_COOKIE}=`))
    ?.split('=')[1];
  return picked ? picked === 'NG' : Intl.DateTimeFormat().resolvedOptions().timeZone === 'Africa/Lagos';
};

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
};

const chosenLanguage = (): StickerLanguage | null => {
  const stored = window.localStorage.getItem(STORE_KEY);
  return isStickerLanguage(stored) ? stored : null;
};

/** Null goes back to following the phone's language. */
export const chooseStickerLanguage = (language: StickerLanguage | null) => {
  if (language) window.localStorage.setItem(STORE_KEY, language);
  else window.localStorage.removeItem(STORE_KEY);
  for (const listener of listeners) listener();
};

export const useChosenStickerLanguage = (): StickerLanguage | null =>
  useSyncExternalStore(subscribe, chosenLanguage, () => null);

export const usePhoneLanguage = (): StickerLanguage =>
  useSyncExternalStore(
    subscribe,
    () => languageFor(window.navigator.languages, isInNigeria()),
    () => 'en' as const,
  );

/** The language this viewer reads stickers in. */
export const useStickerLanguage = (): StickerLanguage => {
  const chosen = useChosenStickerLanguage();
  const phone = usePhoneLanguage();
  return chosen ?? phone;
};
