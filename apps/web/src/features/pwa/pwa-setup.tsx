'use client';

import { useEffect } from 'react';
import { useInstallStore, type InstallPromptEvent } from './install-store';

/** Registers the service worker and catches the browser's offer to install. Renders nothing. */
export const PwaSetup = () => {
  const setOffer = useInstallStore((state) => state.setOffer);
  useEffect(() => {
    // In development a saved copy of the app would hide the changes being made.
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      void navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }
    const onOffer = (event: Event) => {
      event.preventDefault();
      setOffer(event as InstallPromptEvent);
    };
    const onInstalled = () => setOffer(null);
    window.addEventListener('beforeinstallprompt', onOffer);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onOffer);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [setOffer]);
  return null;
};
