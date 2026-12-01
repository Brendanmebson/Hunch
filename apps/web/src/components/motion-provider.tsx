'use client';

import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

/** Motion follows the visitor's reduced-motion setting everywhere: transforms are skipped, fades stay. */
export const MotionProvider = ({ children }: { readonly children: ReactNode }) => (
  <MotionConfig reducedMotion="user">{children}</MotionConfig>
);
