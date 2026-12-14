'use client';

import { useCallback, useEffect, useRef } from 'react';

/** setTimeout that is dropped if the game is left before it fires. */
export const useLater = () => {
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  return useCallback((ms: number, run: () => void) => {
    timers.current.push(window.setTimeout(run, ms));
  }, []);
};
