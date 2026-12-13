'use client';

import { useEffect, useRef, useState } from 'react';

/** A value swinging between 0 and 100, for aim and power meters. Stops, and keeps its value, when inactive. */
export const useSweep = (isActive: boolean, periodMs: number): number => {
  const [value, setValue] = useState(0);
  const started = useRef(0);
  useEffect(() => {
    if (!isActive) return;
    let frame = 0;
    started.current = performance.now();
    const step = (time: number) => {
      const turns = ((time - started.current) / periodMs) % 1;
      setValue(Math.round((turns < 0.5 ? turns * 2 : 2 - turns * 2) * 100));
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [isActive, periodMs]);
  return value;
};
