'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getAuthService } from '@/features/auth/get-auth-service';
import { currentSubscription, isPushSupported } from '@/features/pwa/push';
import { useDataSource } from '@/lib/data/data-source-context';

export const useSignOut = () => {
  const router = useRouter();
  const [hasFailed, setHasFailed] = useState(false);
  const dataSource = useDataSource();

  /** The next person on this phone mustn't get your reminders. Never stands in the way of leaving. */
  const stopNotifications = async () => {
    try {
      const subscription = isPushSupported() ? await currentSubscription() : null;
      if (!subscription) return;
      await dataSource.removePushSubscription(subscription.endpoint);
      await subscription.unsubscribe();
    } catch {
      // Offline or blocked storage: signing out still goes ahead.
    }
  };

  const signOut = async () => {
    await stopNotifications();
    try {
      await getAuthService().signOut();
    } catch {
      setHasFailed(true);
      return;
    }
    router.replace('/');
    router.refresh();
  };

  return { signOut, hasFailed };
};
