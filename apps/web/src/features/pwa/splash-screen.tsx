'use client';

import { useEffect, useState } from 'react';
import { HunchMark } from '@/components/hunch-mark';

const SEEN_KEY = 'hunch-splash-seen';
const SHOW_MS = 1600;
const FADE_MS = 400;

/**
 * Runs before first paint: marks the page when it was opened as an installed app,
 * once per launch, so the splash covers the screen from the very first frame.
 */
export const SPLASH_BOOT_SCRIPT = `(function(){try{var s=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;if(s&&!sessionStorage.getItem('${SEEN_KEY}')){document.documentElement.setAttribute('data-splash','on')}}catch(e){}})();`;

/** A short branded intro shown only when Hunch opens as an installed app, never in the browser. */
export const SplashScreen = () => {
  const [phase, setPhase] = useState<'idle' | 'visible' | 'leaving' | 'gone'>('idle');

  useEffect(() => {
    if (document.documentElement.getAttribute('data-splash') !== 'on') {
      setPhase('gone');
      return;
    }
    sessionStorage.setItem(SEEN_KEY, '1');
    setPhase('visible');
    const leave = window.setTimeout(() => setPhase('leaving'), SHOW_MS);
    const done = window.setTimeout(() => {
      setPhase('gone');
      document.documentElement.removeAttribute('data-splash');
    }, SHOW_MS + FADE_MS);
    return () => {
      window.clearTimeout(leave);
      window.clearTimeout(done);
    };
  }, []);

  if (phase === 'gone') return null;

  return (
    <div className="splash" data-leaving={phase === 'leaving'} aria-hidden="true">
      <HunchMark className="splash-ball size-24" />
      <p className="splash-word font-hero text-5xl font-extrabold tracking-tight italic">Hunch</p>
      <p className="splash-tag text-base font-medium">Call it before they play it.</p>
    </div>
  );
};
