'use client';

import { useCallback, useEffect, useState } from 'react';

/**
 * Pause state for a live game. It pauses by itself when the tab is hidden, and P or Escape
 * toggle it while a go is on. Starting a new go clears it.
 */
export const usePause = (isActive: boolean) => {
  const [isPaused, setPaused] = useState(false);
  const toggle = useCallback(() => setPaused((value) => !value), []);

  useEffect(() => {
    if (!isActive) return;
    const onHide = () => {
      if (document.hidden) setPaused(true);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key.toLowerCase() === 'p') setPaused((value) => !value);
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('keydown', onKey);
    };
  }, [isActive]);

  // A go that ends, or a new one, never starts paused.
  useEffect(() => {
    if (!isActive) setPaused(false);
  }, [isActive]);

  return { isPaused: isActive && isPaused, toggle, setPaused };
};
