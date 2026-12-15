'use client';

import { Download, Share } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { useInstallStore } from './install-store';

type Device = 'installed' | 'ios' | 'other';

const deviceNow = (): Device => {
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    ('standalone' in navigator && navigator.standalone === true);
  if (isStandalone) return 'installed';
  // An iPad says it's a Mac, but a Mac has no touch screen.
  const isIos =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);
  return isIos ? 'ios' : 'other';
};

const neverChanges = () => () => undefined;

/** How to put Hunch on the home screen, in whatever way this browser allows. */
export const InstallHelp = () => {
  // Unknown on the server, so nothing is claimed until the browser has been asked.
  const device = useSyncExternalStore(neverChanges, deviceNow, () => null);
  const offer = useInstallStore((state) => state.offer);
  const setOffer = useInstallStore((state) => state.setOffer);

  if (!device) return null;
  if (device === 'installed') return <p className="text-small text-mute">You’re using the installed app.</p>;
  if (offer)
    return (
      <Button
        className="w-full"
        onClick={() => {
          // Each offer can only be used once.
          void offer.prompt().finally(() => setOffer(null));
        }}
      >
        <Download aria-hidden="true" />
        Install Hunch
      </Button>
    );
  if (device === 'ios')
    return (
      <p className="text-small text-mute">
        In Safari, tap the Share button{' '}
        <Share aria-label="Share" className="inline size-4 align-text-bottom" />, then{' '}
        <b className="text-ink">Add to Home Screen</b>.
      </p>
    );
  return (
    <p className="text-small text-mute">
      Open your browser’s menu and choose <b className="text-ink">Install app</b> or{' '}
      <b className="text-ink">Add to Home screen</b>.
    </p>
  );
};
