'use client';

import { useEffect, useState } from 'react';
import { appConfig } from '@/lib/config';
import { useDataSource } from '@/lib/data/data-source-context';
import { currentSubscription, isPushSupported, keysOf, PUSH_PUBLIC_KEY, subscribe } from './push';

type Status = 'hidden' | 'unsupported' | 'off' | 'on' | 'blocked';

const statusNow = async (): Promise<Status> => {
  if (!PUSH_PUBLIC_KEY) return 'hidden';
  if (!isPushSupported()) return 'unsupported';
  if (!(await navigator.serviceWorker.getRegistration())) return 'hidden';
  if (Notification.permission === 'denied') return 'blocked';
  return (await currentSubscription()) ? 'on' : 'off';
};

/** Shown once, so the player sees what a reminder looks like and that it arrives. */
const sayHello = async () => {
  const registration = await navigator.serviceWorker.ready;
  await registration.showNotification('Reminders are on', {
    body:
      appConfig.dataSource === 'seed'
        ? 'This is the demo, so no match reminders will follow.'
        : 'We’ll nudge you before picks lock.',
    icon: '/icons/icon-192.png',
  });
};

/** Whether reminders also pop up on this phone. */
export const PushToggle = () => {
  const dataSource = useDataSource();
  const [status, setStatus] = useState<Status>('hidden');
  const [isBusy, setIsBusy] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    void statusNow()
      .then(setStatus)
      .catch(() => setStatus('hidden'));
  }, []);

  const turnOn = async () => {
    if ((await Notification.requestPermission()) !== 'granted') return;
    const subscription = await subscribe();
    const keys = keysOf(subscription);
    if (!keys) throw new Error('The browser gave a subscription with no keys');
    await dataSource.savePushSubscription(keys);
    await sayHello();
  };

  const turnOff = async () => {
    const subscription = await currentSubscription();
    if (!subscription) return;
    await dataSource.removePushSubscription(subscription.endpoint);
    await subscription.unsubscribe();
  };

  const change = async (on: boolean) => {
    setIsBusy(true);
    setHasFailed(false);
    try {
      await (on ? turnOn() : turnOff());
    } catch {
      setHasFailed(true);
    }
    setStatus(await statusNow());
    setIsBusy(false);
  };

  if (status === 'hidden') return null;
  if (status === 'unsupported')
    return (
      <p className="my-2 text-caption text-mute">
        For notifications on this phone, install Hunch first. On iPhone: Share, then Add to Home Screen.
      </p>
    );
  return (
    <div className="my-2">
      <label className="flex min-h-11 items-center gap-3 text-body font-medium">
        <input
          type="checkbox"
          className="size-5 shrink-0 accent-pitch"
          checked={status === 'on'}
          disabled={status === 'blocked' || isBusy}
          onChange={(event) => void change(event.target.checked)}
        />
        Notifications on this phone
      </label>
      {status === 'blocked' ? (
        <p className="text-caption text-mute">
          Notifications are blocked for Hunch. Allow them in your browser or phone settings.
        </p>
      ) : null}
      {hasFailed ? (
        <p role="alert" className="text-small text-danger">
          Couldn’t change notifications. Try again.
        </p>
      ) : null}
    </div>
  );
};
