'use client';

import { motion } from 'motion/react';
import type { ReactNode } from 'react';

type RevealProps = { readonly children: ReactNode; readonly delay?: number; readonly className?: string };

/** Fades a block up once as it scrolls into view. Motion skips it under reduced motion. */
export const Reveal = ({ children, delay = 0, className }: RevealProps) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '0px 0px -10% 0px' }}
    transition={{ duration: 0.55, ease: [0.23, 1, 0.32, 1], delay }}
  >
    {children}
  </motion.div>
);
