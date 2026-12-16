import { DEFAULT_OUTFIT, type Outfit } from '@hunch/scoring';
import { motion } from 'motion/react';
import { AvatarFigure } from '@/features/profile/avatar-figure';

type Character = { readonly name: string; readonly colour: string; readonly outfit: Outfit };

const make = (name: string, colour: string, changes: Partial<Outfit>): Character => ({
  name,
  colour,
  outfit: { ...DEFAULT_OUTFIT, backdrop: 'bg-plain', ...changes },
});

/** Hunch's mini game cast. */
export const CAST = {
  musa: make('Big Musa', '#f0a81c', { skin: 'sk-5', hair: 'hs-bald' }),
  tunde: make('Sharp Tunde', '#c8102e', { skin: 'sk-4', hair: 'hs-mohawk' }),
  amara: make('Coach Amara', '#1d4ed8', { skin: 'sk-5', hair: 'hs-braids', extras: ['ex-glasses'] }),
  kaka: make('Baller Kaka', '#0f766e', { skin: 'sk-3', hair: 'hs-locs', extras: ['ex-headband'] }),
  keeper: make('Keeper', '#f0a81c', {
    skin: 'sk-5',
    hair: 'hs-bald',
    top: 'top-keeper',
    bottom: 'bot-club',
    pose: 'ps-fist',
  }),
  bobo: make('Bruiser Bobo', '#6d28d9', { skin: 'sk-6', hair: 'hs-fade' }),
} as const;

export type CharacterId = keyof typeof CAST;

/** The character's face. */
export const CharacterFace = ({
  who,
  className,
}: {
  readonly who: CharacterId;
  readonly className?: string;
}) => (
  <span
    aria-hidden="true"
    className={`block shrink-0 overflow-hidden rounded-full ${className ?? 'size-14'}`}
  >
    <AvatarFigure outfit={CAST[who].outfit} clubColour={CAST[who].colour} crop="head" className="size-full" />
  </span>
);

/** A character with something to say about how it's going. */
export const CharacterLine = ({ who, line }: { readonly who: CharacterId; readonly line: string }) => (
  <div className="mb-3 flex items-end gap-2">
    <CharacterFace who={who} />
    <motion.p
      key={line}
      initial={{ opacity: 0, scale: 0.92, x: -6 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      className="origin-bottom-left rounded-[14px_14px_14px_4px] border border-line bg-surface px-3.5 py-2 text-small shadow-sm"
    >
      <b className="block text-caption text-mute">{CAST[who].name}</b>
      {line}
    </motion.p>
  </div>
);
