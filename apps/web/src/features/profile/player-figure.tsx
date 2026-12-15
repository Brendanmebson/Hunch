'use client';

import { clubByName } from '@hunch/scoring';
import { cn } from '@/lib/cn';
import { useProfileQuery } from '@/lib/data/queries';
import { AvatarFigure, type AvatarCrop } from './avatar-figure';

const FALLBACK_CLUB_COLOUR = '#0d5c3a';

type PlayerFigureProps = {
  readonly size?: 'small' | 'large';
  readonly crop?: AvatarCrop;
  readonly className?: string;
};

/**
 * The signed-in player's character, head and shoulders, wherever their avatar shows.
 * Until the profile loads it's an empty circle, never initials, so the picture is the
 * same everywhere.
 */
export const PlayerFigure = ({ size = 'small', crop = 'head', className }: PlayerFigureProps) => {
  const { data: profile } = useProfileQuery();
  const frame = cn(
    'block shrink-0 overflow-hidden rounded-full ring-referee',
    size === 'small' ? 'size-9 ring-2' : 'size-18 ring-4',
    className,
  );
  if (!profile) return <span aria-hidden="true" className={cn(frame, 'bg-soft')} />;
  if (profile.photo) {
    return (
      <span className={frame}>
        {/* A saved photo is a data URL, so next/image does not apply. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={profile.photo} alt="" draggable={false} className="size-full object-cover" />
      </span>
    );
  }
  return (
    <span className={frame}>
      <AvatarFigure
        outfit={profile.outfit}
        clubColour={clubByName(profile.favouriteClub)?.colour ?? FALLBACK_CLUB_COLOUR}
        crop={crop}
        className="size-full"
      />
    </span>
  );
};
