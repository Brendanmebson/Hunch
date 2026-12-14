'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Player } from '@/features/games/figures';
import { Football } from '@/features/games/football-art';
import { Keeper } from '@/features/games/keeper-art';
import { Goal, Stadium } from '@/features/games/scene';
import { GAMES_SECTION } from './content';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

type ShotId = (typeof GAMES_SECTION.shots)[number]['id'];

/** The games' own artwork, posed. */
const ART: Readonly<Record<ShotId, { readonly horizon: number; readonly scene: ReactNode }>> = {
  penalties: {
    horizon: 70,
    scene: (
      <>
        <Goal className="inset-x-4 top-4 bottom-[30%]" />
        <Keeper className="absolute bottom-[24%] left-[56%] w-16 rotate-[35deg]" />
        <Football className="absolute top-[26%] left-[20%] size-9" />
      </>
    ),
  },
  'free-kick': {
    horizon: 55,
    scene: (
      <>
        <Goal className="inset-x-[12%] top-[12%] bottom-[45%]" />
        <Keeper className="absolute top-[20%] left-[22%] w-12" />
        <span className="absolute top-[28%] left-1/2 flex -translate-x-1/2">
          {(['bobo', 'kaka', 'musa'] as const).map((who) => (
            <Player key={who} who={who} className="-mx-4 w-20" />
          ))}
        </span>
        <Football className="absolute bottom-3 left-1/2 size-9 -translate-x-1/2" />
      </>
    ),
  },
  'keepy-ups': {
    horizon: 70,
    scene: (
      <>
        <span className="absolute inset-x-0 top-3 text-center font-display text-[3.5rem] leading-none font-bold text-white/85 tabular-nums">
          12
        </span>
        <Football className="absolute top-[46%] left-[56%] size-14" />
        <Player who="amara" className="absolute bottom-1 left-[18%] w-32" />
      </>
    ),
  },
};

export const Games = () => (
  <section
    id="games"
    aria-labelledby="games-title"
    className="mx-2 mt-20 scroll-mt-6 rounded-xxl bg-pitch-night px-3 py-12 text-chalk sm:mx-6 sm:mt-28 sm:px-6 sm:py-16 lg:mx-8"
  >
    <SectionHeading id="games-title" title={GAMES_SECTION.title} body={GAMES_SECTION.body} />
    <ul className="mx-auto mt-10 grid max-w-[72rem] gap-3 md:grid-cols-3">
      {GAMES_SECTION.shots.map((shot, index) => (
        <li key={shot.id}>
          <Reveal delay={index * 0.08} className="h-full rounded-xl bg-chalk/[0.06] p-3 ring-1 ring-chalk/10">
            <div aria-hidden="true">
              <Stadium horizon={ART[shot.id].horizon} className="h-52 lg:[zoom:1]">
                {ART[shot.id].scene}
              </Stadium>
            </div>
            <h3 className="mt-3 px-1 font-hero text-title font-extrabold italic">{shot.title}</h3>
            <p className="mb-1 px-1 text-small text-chalk/75">{shot.note}</p>
          </Reveal>
        </li>
      ))}
    </ul>
    <ul aria-label="Also on Hunch" className="mx-auto mt-6 flex max-w-[72rem] flex-wrap justify-center gap-2">
      {GAMES_SECTION.more.map((name) => (
        <li key={name} className="rounded-full bg-chalk/10 px-3.5 py-1.5 text-small font-semibold">
          {name}
        </li>
      ))}
    </ul>
    <p className="mt-5 text-center text-small text-chalk/75">{GAMES_SECTION.reward}</p>
    <div className="mt-6 flex justify-center">
      <Button asChild size="lg" className="rounded-full bg-referee text-referee-ink hover:bg-referee/90">
        <Link href="/missions">
          {GAMES_SECTION.cta}
          <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </div>
  </section>
);
