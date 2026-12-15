'use client';

import { hashString } from '@hunch/markets';
import { BODIES, DEFAULT_OUTFIT, HAIR_COLOURS, HAIR_STYLES, SKIN_TONES, type Outfit } from '@hunch/scoring';
import { YOU } from '@hunch/supabase';
import { cn } from '@/lib/cn';
import { isDemoMode } from '@/lib/config';
import { useMemberPicturesQuery } from '@/lib/data/queries';
import { AvatarFigure } from './avatar-figure';
import { PlayerFigure } from './player-figure';
import { samplePictureFor } from './sample-pictures';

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

/** Hairstyles generated characters don't mix: each body picks from the rest. */
const NOT_GENERATED: Readonly<Record<string, readonly string[]>> = {
  'bd-male': ['hs-bob', 'hs-ponytail', 'hs-puffs', 'hs-bun'],
  'bd-female': ['hs-bald', 'hs-fade', 'hs-flattop', 'hs-mohawk', 'hs-quiff', 'hs-sidepart', 'hs-waves'],
};

/** A character made from a name, the same every time, for players whose own picture isn't loaded. */
export const lookFor = (name: string): { readonly outfit: Outfit; readonly colour: string } => {
  const body = pickFrom(BODIES, `body|${name}`).id;
  const hairStyles = HAIR_STYLES.filter((style) => !NOT_GENERATED[body]?.includes(style.id));
  return {
    colour: pickFrom(SHIRT_COLOURS, `shirt|${name}`),
    outfit: {
      ...DEFAULT_OUTFIT,
      body,
      skin: pickFrom(SKIN_TONES, `skin|${name}`).id,
      hair: pickFrom(hairStyles, `hair|${name}`).id,
      hairColour: pickFrom(HAIR_COLOURS.slice(0, 3), `dye|${name}`).id,
      backdrop: pickFrom(BACKDROPS, `bg|${name}`),
    },
  };
};

/**
 * Anyone's display picture. Yours is your photo or character. Others show the picture they chose,
 * if you share a private group. Failing that, the demo's made-up players wear an example picture,
 * and real players get a character of their own, never a stranger's face.
 */
export const PlayerAvatar = ({ name, className }: { readonly name: string; readonly className?: string }) => {
  const { data: pictures } = useMemberPicturesQuery();
  if (name === YOU) return <PlayerFigure size="small" {...(className ? { className } : {})} />;
  const picture = pictures?.[name] ?? (isDemoMode ? samplePictureFor(name) : null);
  if (picture) {
    return (
      <span
        aria-hidden="true"
        className={cn('block size-9 shrink-0 overflow-hidden rounded-full bg-chalk', className)}
      >
        {/* A data URL or a small local file, some of them SVG: next/image doesn't apply. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={picture} alt="" loading="lazy" className="size-full object-cover" />
      </span>
    );
  }
  const { outfit, colour } = lookFor(name);
  return (
    <span aria-hidden="true" className={cn('block size-9 shrink-0 overflow-hidden rounded-full', className)}>
      <AvatarFigure outfit={outfit} clubColour={colour} crop="head" className="size-full" />
    </span>
  );
};
