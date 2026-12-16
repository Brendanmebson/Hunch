'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { lagosDate } from './daily';

/**
 * What the player has done in a daily game today, kept in this browser. A new day starts empty.
 * It is null until the browser has been asked, so the server and the first client render match.
 */
export const useDaily = <T,>(key: string, parse: (raw: unknown) => T | null, empty: T) => {
  const [state, setState] = useState<{ readonly date: string; readonly value: T } | null>(null);
  const date = useRef('');
  const parseRef = useRef(parse);
  useEffect(() => {
    date.current = lagosDate();
    try {
      const stored: unknown = JSON.parse(window.localStorage.getItem(key) ?? 'null');
      if (typeof stored === 'object' && stored !== null && 'date' in stored && 'value' in stored) {
        const value = stored.date === date.current ? parseRef.current(stored.value) : null;
        if (value !== null) return setState({ date: date.current, value });
      }
    } catch {
      // Unreadable or private browsing: start the day fresh.
    }
    setState({ date: date.current, value: empty });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const save = useCallback(
    (value: T) => {
      setState({ date: date.current, value });
      try {
        window.localStorage.setItem(key, JSON.stringify({ date: date.current, value }));
      } catch {
        // The game still works, it just isn't remembered.
      }
    },
    [key],
  );

  return [state, save] as const;
};

export const parseStrings = (raw: unknown): string[] | null =>
  Array.isArray(raw) && raw.every((item): item is string => typeof item === 'string') ? raw : null;

export const parseCount = (raw: unknown): number | null =>
  typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 ? raw : null;
