'use client';

import { motion } from 'motion/react';
import { hashString, seededRandom } from '@hunch/markets';

const BAR_COUNT = 30;
const random = seededRandom(hashString('landing-call-bars'));
/** Over and under picks through the morning, made up but stable between renders. */
const BARS = Array.from({ length: BAR_COUNT }, (_, index) => {
  const wave = Math.sin(index / 4.2) * 0.25;
  return { over: 0.45 + wave + random() * 0.3, under: 0.4 - wave * 0.6 + random() * 0.3 };
});

/** Advantage 2: picks on over/under 2.5 through the day, mirrored like the landing's analytics chart. */
export const CallBarsArt = () => (
  <div aria-hidden="true" className="flex h-full flex-col px-1">
    <div className="mb-2 flex justify-between text-micro text-mute tabular-nums">
      <span>9:00</span>
      <span>12:00</span>
      <span>15:00</span>
    </div>
    <div className="relative grid min-h-0 flex-1 grid-cols-[repeat(30,minmax(0,1fr))] gap-[3px]">
      {BARS.map((bar, index) => (
        <div key={index} className="flex h-full flex-col">
          <div className="flex flex-1 items-end">
            <motion.span
              className="block w-full origin-bottom rounded-t-[2px] bg-referee"
              style={{ height: `${Math.round(bar.over * 100)}%` }}
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1], delay: index * 0.015 }}
            />
          </div>
          <div className="flex flex-1 items-start">
            <motion.span
              className="block w-full origin-top rounded-b-[2px] bg-pitch"
              style={{ height: `${Math.round(bar.under * 100)}%` }}
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1], delay: index * 0.015 }}
            />
          </div>
        </div>
      ))}
    </div>
    <div className="mt-2 flex justify-between text-micro font-medium">
      <span className="flex items-center gap-1.5">
        <span className="size-2 rounded-xs bg-referee" />
        Over 2.5
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-2 rounded-xs bg-pitch" />
        Under 2.5
      </span>
    </div>
  </div>
);
