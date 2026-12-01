'use client';

import { useEffect, useState } from 'react';

const RESEND_AFTER_SECONDS = 30;

/** Seconds until another code can be sent. `restart` starts the wait again after a send. */
export const useResendCountdown = () => {
  const [secondsLeft, setSecondsLeft] = useState(RESEND_AFTER_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  return { secondsLeft, restart: () => setSecondsLeft(RESEND_AFTER_SECONDS) };
};

export const formatCountdown = (seconds: number): string => `0:${String(seconds).padStart(2, '0')}`;
