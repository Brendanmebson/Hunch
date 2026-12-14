'use client';

import { User } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { Crest } from '@/components/crest';
import { cn } from '@/lib/cn';
import { photoUrl } from '@/lib/players/photo-url';

/** For the badge of a club with no crest file. */
const BADGE_COLOUR = '#0d5c3a';

type PlayerPhotoProps = {
  readonly name: string;
  readonly club: string;
  /** Whose crest sits on the corner, when it isn't the club they play for now. */
  readonly badge?: string;
  /** Sets the size, such as `size-16`. */
  readonly className: string;
};

/**
 * A footballer's face with their club's crest on the corner. The photo is only asked for once it
 * scrolls into view; until it arrives, or if there isn't one, a silhouette stands in.
 */
export const PlayerPhoto = ({ name, club, badge = club, className }: PlayerPhotoProps) => {
  const src = photoUrl(name, club);
  const [failed, setFailed] = useState<string | null>(null);
  return (
    <span aria-hidden="true" className={cn('relative block shrink-0', className)}>
      <span className="absolute inset-0 grid place-items-center overflow-hidden rounded-full bg-soft">
        <User className="size-1/2 text-mute" />
        {failed === src ? null : (
          <Image
            src={src}
            alt=""
            fill
            sizes="96px"
            unoptimized
            onError={() => setFailed(src)}
            className="bg-white object-cover"
          />
        )}
      </span>
      <span className="absolute -right-1 -bottom-1 size-2/5">
        <Crest teamName={badge} colour={BADGE_COLOUR} className="size-full text-[0.45rem]" />
      </span>
    </span>
  );
};
