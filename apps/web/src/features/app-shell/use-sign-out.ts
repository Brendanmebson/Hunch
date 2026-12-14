'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getAuthService } from '@/features/auth/get-auth-service';

export const useSignOut = () => {
  const router = useRouter();
  const [hasFailed, setHasFailed] = useState(false);

  const signOut = async () => {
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
