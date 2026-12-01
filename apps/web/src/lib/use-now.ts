'use client';

import { useEffect, useState } from 'react';

const ONE_MINUTE = 60_000;

/** The time from `read`, refreshed every minute so kick-off locks apply without a reload. */
export const useNow = (read: () => Date, intervalMs = ONE_MINUTE): Date => {
  const [now, setNow] = useState(read);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(read()), intervalMs);
    return () => window.clearInterval(timer);
  }, [read, intervalMs]);
  return now;
};
