'use client';

import { useEffect, useState } from 'react';

const STEPS = 14;
const STEP_MS = 40;

/** Counts from 0 up to the target after a delay. Jumps straight there when motion is reduced. */
export const useCountUp = (target: number, delayMs: number, isActive: boolean): number => {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!isActive) {
      setValue(0);
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return;
    }
    let step = 0;
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      timer = setInterval(() => {
        step += 1;
        setValue(Math.round((target * step) / STEPS));
        if (step >= STEPS) clearInterval(timer);
      }, STEP_MS);
    }, delayMs);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
    };
  }, [target, delayMs, isActive]);
  return value;
};
