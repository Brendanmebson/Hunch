import type { ReactNode } from 'react';
import { ADVANTAGES, ADVANTAGES_TITLE } from './content';
import { CallBarsArt } from './call-bars-art';
import { CallBoardArt } from './call-board-art';
import { RecapArt } from './recap-art';
import { Reveal } from './reveal';

const ART: Record<(typeof ADVANTAGES)[number]['id'], ReactNode> = {
  calls: <CallBoardArt />,
  markets: <CallBarsArt />,
  tables: <RecapArt />,
};

export const Advantages = () => (
  <section
    id="features"
    aria-labelledby="advantages-title"
    className="relative z-10 mx-2 scroll-mt-6 rounded-xxl bg-surface px-3 pt-12 pb-10 sm:mx-6 sm:px-6 sm:pt-16 lg:mx-8"
  >
    <h2
      id="advantages-title"
      className="text-center font-hero text-section font-extrabold tracking-[-0.015em] italic"
    >
      {ADVANTAGES_TITLE}
    </h2>
    <div className="mx-auto mt-8 grid max-w-[72rem] gap-3 sm:mt-12 md:grid-cols-3 md:gap-3.5">
      {ADVANTAGES.map((advantage, index) => (
        <Reveal key={advantage.title} delay={index * 0.08} className="flex flex-col rounded-xl bg-canvas p-3">
          <div className="h-52 overflow-hidden rounded-lg bg-surface p-3">{ART[advantage.id]}</div>
          <h3 className="mt-4 px-1 font-hero text-title font-bold tracking-tight uppercase italic">
            {advantage.title}
          </h3>
          <p className="mt-1.5 mb-1 px-1 text-small leading-snug text-ink/80">{advantage.body}</p>
        </Reveal>
      ))}
    </div>
  </section>
);
