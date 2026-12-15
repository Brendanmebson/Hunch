'use client';

import { clubByName, type Outfit } from '@hunch/scoring';
import { AvatarFigure } from './avatar-figure';

/** Kit colour before a club is picked: Hunch's own pitch green. */
const NO_CLUB_COLOUR = '#0d5c3a';

type ClubKitPreviewProps = {
  readonly outfit: Outfit;
  /** The club being looked at, before it's saved. */
  readonly club: string | null;
};

/** The player's character wearing the picked club's kit, so they see it before saving. */
export const ClubKitPreview = ({ outfit, club }: ClubKitPreviewProps) => (
  <div className="mx-auto mb-4 w-40 overflow-hidden rounded-xl ring-2 ring-line sm:w-44">
    <AvatarFigure
      outfit={outfit}
      clubColour={clubByName(club)?.colour ?? NO_CLUB_COLOUR}
      clubName={club}
      label={club ? `Your character in the ${club} kit` : 'Your character'}
      className="aspect-[4/5] w-full"
    />
  </div>
);
