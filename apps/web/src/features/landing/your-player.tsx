import { DEFAULT_OUTFIT, type Outfit } from '@hunch/scoring';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { AvatarFigure } from '@/features/profile/avatar-figure';
import { PLAYER_SECTION } from './content';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

const look = (changes: Partial<Outfit>): Outfit => ({ ...DEFAULT_OUTFIT, ...changes });

const LOOKS = [
  { name: 'Home kit', colour: '#c8102e', outfit: look({ skin: 'sk-5', hair: 'hs-braids' }) },
  { name: 'Mohawk', colour: '#1d4ed8', outfit: look({ skin: 'sk-3', hair: 'hs-mohawk' }) },
  {
    name: 'Locs and headband',
    colour: '#0f766e',
    outfit: look({ skin: 'sk-4', hair: 'hs-locs', extras: ['ex-headband'] }),
  },
  {
    name: 'Glasses',
    colour: '#f0a81c',
    outfit: look({ skin: 'sk-6', hair: 'hs-fade', extras: ['ex-glasses'] }),
  },
] as const;

export const YourPlayer = () => (
  <section aria-labelledby="player-title" className="px-4 pt-20 sm:px-6 sm:pt-28">
    <SectionHeading id="player-title" title={PLAYER_SECTION.title} body={PLAYER_SECTION.body} />
    <ul className="mx-auto mt-10 grid max-w-[64rem] grid-cols-2 gap-3 md:grid-cols-4">
      {LOOKS.map((item, index) => (
        <li key={item.name}>
          <Reveal delay={index * 0.06} className="overflow-hidden rounded-xl bg-surface shadow-card">
            <AvatarFigure outfit={item.outfit} clubColour={item.colour} className="aspect-[4/5] w-full" />
            <p className="p-3 text-center text-small font-semibold">{item.name}</p>
          </Reveal>
        </li>
      ))}
    </ul>
    <div className="mt-8 flex justify-center">
      <Button asChild variant="contrast" size="lg" className="rounded-full">
        <Link href="/profile">
          {PLAYER_SECTION.cta}
          <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </div>
  </section>
);
