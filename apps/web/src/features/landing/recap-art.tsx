import { winPoints } from '@hunch/markets';
import Image from 'next/image';

const RECAPS = [
  {
    src: '/landing/friends-tv.jpg',
    alt: 'Friends react to a match at an outdoor café',
    tag: 'FT 2–1',
    caption: 'Matchday Crew called Chelsea 2–1 on the nose',
  },
  {
    src: '/landing/player-motion.jpg',
    alt: 'A player drives forward with the ball',
    tag: `+${winPoints(0.5)} pts`,
    caption: 'Office 5-a-side got 6 of 9 calls right',
  },
] as const;

/** Advantage 3: two results with photos, after the landing's highlights card. */
export const RecapArt = () => (
  <div className="grid h-full grid-cols-2 content-center gap-3">
    {RECAPS.map((recap) => (
      <figure key={recap.src} className="m-0">
        <div className="relative aspect-[4/3] overflow-hidden rounded-md">
          <Image
            src={recap.src}
            alt={recap.alt}
            fill
            sizes="(min-width: 1024px) 12rem, 40vw"
            className="object-cover"
          />
          <span className="absolute bottom-1.5 left-1.5 rounded-sm bg-contrast/85 px-1.5 py-0.5 text-micro font-semibold text-contrast-ink tabular-nums">
            {recap.tag}
          </span>
        </div>
        <figcaption className="mt-1.5 text-micro leading-snug font-semibold text-ink">
          {recap.caption}
        </figcaption>
      </figure>
    ))}
  </div>
);
