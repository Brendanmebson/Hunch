'use client';

import { YOU } from '@hunch/supabase';
import { PlayerLink } from '@/features/people/player-link';
import { PlayerAvatar } from '@/features/profile/player-avatar';
import { cn } from '@/lib/cn';
import { useLooks } from './use-looks';

export const ProTag = ({ className }: { readonly className?: string }) => (
  <span
    className={cn(
      'ml-1 inline-block rounded-sm bg-referee px-1 align-[1px] font-sans text-micro leading-tight font-bold text-referee-ink',
      className,
    )}
  >
    PRO
  </span>
);

/** A player's name. The signed-in player's shows their name colour and PRO tag. */
type PlayerNameProps = {
  readonly name: string;
  /** On an always-dark band (the pitch-green headers), use the light shade of the name colour. */
  readonly onDark?: boolean;
  /** Put the player's picture before the name, as lists of players do. */
  readonly picture?: boolean;
  /** Opens their profile when tapped. Leave off inside a link or button. */
  readonly linked?: boolean;
};

export const PlayerName = ({ name, onDark = false, picture = false, linked = false }: PlayerNameProps) => {
  const looks = useLooks();
  const isYou = name === YOU;
  const colour = isYou ? (onDark ? looks.nameColourOnDark : looks.nameColour) : null;
  const label = (
    <>
      {colour ? (
        <span className="font-bold" style={{ color: colour }}>
          {name}
        </span>
      ) : (
        name
      )}
      {isYou && looks.hasPro ? <ProTag /> : null}
    </>
  );
  const shown = picture ? (
    <span className="inline-flex max-w-full items-center gap-2 align-middle">
      <PlayerAvatar name={name} className="size-6" />
      <span className="min-w-0 truncate">{label}</span>
    </span>
  ) : (
    label
  );
  if (!linked || isYou) return shown;
  return (
    <PlayerLink name={name} className="max-w-full">
      {shown}
    </PlayerLink>
  );
};
