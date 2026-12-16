'use client';

import { hashString } from '@hunch/markets';
import {
  BODIES,
  CHARACTER_FEATURES,
  clubByName,
  DEFAULT_OUTFIT,
  HAIR_COLOURS,
  HAIR_STYLES,
  SKIN_TONES,
  wearPiecesIn,
  type Outfit,
  type WearPiece,
  type WearSlot,
} from '@hunch/scoring';
import { YOU } from '@hunch/supabase';
import { cn } from '@/lib/cn';
import { isDemoMode } from '@/lib/config';
import { useMemberOutfitsQuery, useMemberPicturesQuery } from '@/lib/data/queries';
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

const idFrom = (options: readonly { readonly id: string }[], seed: string): string =>
  pickFrom(options, seed).id;

/** Face and posture features picked freely for a generated character. */
const RANDOM_FEATURES = [
  'face',
  'eyes',
  'eyeColour',
  'brows',
  'nose',
  'mouth',
  'ears',
  'sleeves',
  'tuck',
  'pose',
] as const;

/** Clothes in the shop's everyday price range, so a generated player looks like a person, not a trophy. */
const EVERYDAY_PRICE = 3000;
const everyday = (slot: WearSlot) => wearPiecesIn(slot).filter((piece) => piece.price <= EVERYDAY_PRICE);

/** Up to two accessories that don't share a place on the body. */
const extrasFor = (name: string): string[] => {
  const pool = everyday('extra').filter((piece) => piece.price <= 1600);
  const picked = [0, 1].flatMap((index): WearPiece[] =>
    hashString(`extra-on|${index}|${name}`) % 3 === 0 ? [pickFrom(pool, `extra|${index}|${name}`)] : [],
  );
  return picked
    .filter((piece, index) => picked.findIndex((other) => other.zone === piece.zone) === index)
    .map((piece) => piece.id);
};

/**
 * A character made from a name, the same every time, for players whose own picture isn't loaded.
 * Everything is picked at random from what the wardrobe offers: clothes needn't be a club shirt.
 */
export const lookFor = (
  name: string,
  saved?: Outfit,
): { readonly outfit: Outfit; readonly colour: string } => {
  const colour = pickFrom(SHIRT_COLOURS, `shirt|${name}`);
  if (saved) return { outfit: saved, colour };
  const body = pickFrom(BODIES, `body|${name}`).id;
  const hairStyles = HAIR_STYLES.filter((style) => !NOT_GENERATED[body]?.includes(style.id));
  const features = Object.fromEntries(
    RANDOM_FEATURES.map((key) => [key, idFrom(CHARACTER_FEATURES[key], `${key}|${name}`)]),
  );
  const beards = CHARACTER_FEATURES.beard.filter((option) => option.id !== 'bz-none');
  const earrings = CHARACTER_FEATURES.earrings.filter((option) => option.id !== 'er-none');
  return {
    colour,
    outfit: {
      ...DEFAULT_OUTFIT,
      ...features,
      body,
      skin: pickFrom(SKIN_TONES, `skin|${name}`).id,
      hair: pickFrom(hairStyles, `hair|${name}`).id,
      hairColour: pickFrom(HAIR_COLOURS.slice(0, 3), `dye|${name}`).id,
      beard:
        body === 'bd-male' && hashString(`beard-on|${name}`) % 3 === 0
          ? pickFrom(beards, `beard|${name}`).id
          : 'bz-none',
      earrings: hashString(`ring-on|${name}`) % 4 === 0 ? pickFrom(earrings, `ring|${name}`).id : 'er-none',
      top: pickFrom(everyday('top'), `top|${name}`).id,
      bottom: pickFrom(everyday('bottom'), `bottom|${name}`).id,
      boots: pickFrom(everyday('boots'), `boots|${name}`).id,
      extras: extrasFor(name),
      kitNumber: 1 + (hashString(`number|${name}`) % 99),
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
  const { data: outfits } = useMemberOutfitsQuery();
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
  const { outfit, colour } = lookFor(name, outfits?.[name]);
  return (
    <span aria-hidden="true" className={cn('block size-9 shrink-0 overflow-hidden rounded-full', className)}>
      <AvatarFigure outfit={outfit} clubColour={colour} crop="head" className="size-full" />
    </span>
  );
};

/**
 * Another player's whole character, standing on their backdrop. It's built from their name the
 * same way their small picture is, and wears their club's colours when we know the club.
 */
export const PlayerCharacter = ({
  name,
  club,
  className,
}: {
  readonly name: string;
  readonly club?: string | null;
  readonly className?: string;
}) => {
  const { data: outfits } = useMemberOutfitsQuery();
  const { outfit, colour } = lookFor(name, outfits?.[name]);
  return (
    <span aria-hidden="true" className={cn('block overflow-hidden rounded-2xl', className)}>
      <AvatarFigure
        outfit={outfit}
        clubColour={(club ? clubByName(club)?.colour : null) ?? colour}
        crop="full"
        className="size-full"
      />
    </span>
  );
};
