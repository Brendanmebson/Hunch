'use client';

import { hashString } from '@hunch/markets';
import { DEFAULT_OUTFIT, HAIR_COLOURS, HAIR_STYLES, SKIN_TONES, type Outfit } from '@hunch/scoring';
import { YOU } from '@hunch/supabase';
import { cn } from '@/lib/cn';
import { AvatarFigure } from './avatar-figure';
import { PlayerFigure } from './player-figure';

const SHIRT_COLOURS = [
  '#c8102e',
  '#1d4ed8',
  '#0d5c3a',
  '#6d28d9',
  '#c2410c',
  '#0f766e',
  '#111827',
  '#b45309',
];
const BACKDROPS = ['bg-pitch', 'bg-plain', 'bg-sunset', 'bg-floodlights', 'bg-stadium'];

const pickFrom = <T,>(list: readonly T[], seed: string): T => list[hashString(seed) % list.length] as T;

/** A character made from a name, the same every time, for players whose own picture isn't loaded. */
export const lookFor = (name: string): { readonly outfit: Outfit; readonly colour: string } => ({
  colour: pickFrom(SHIRT_COLOURS, `shirt|${name}`),
  outfit: {
    ...DEFAULT_OUTFIT,
    skin: pickFrom(SKIN_TONES, `skin|${name}`).id,
    hair: pickFrom(HAIR_STYLES, `hair|${name}`).id,
    hairColour: pickFrom(HAIR_COLOURS.slice(0, 3), `dye|${name}`).id,
    backdrop: pickFrom(BACKDROPS, `bg|${name}`),
  },
});

/** Anyone's display picture: yours is your photo or character, everyone else gets a character of their own. */
export const PlayerAvatar = ({ name, className }: { readonly name: string; readonly className?: string }) => {
  if (name === YOU) return <PlayerFigure size="small" {...(className ? { className } : {})} />;
  const { outfit, colour } = lookFor(name);
  return (
    <span aria-hidden="true" className={cn('block size-9 shrink-0 overflow-hidden rounded-full', className)}>
      <AvatarFigure outfit={outfit} clubColour={colour} crop="head" className="size-full" />
    </span>
  );
};
