'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/cn';
import type { Footballer } from './players';

/** Wikipedia page titles where the plain name lands on a disambiguation page. */
const PAGE: Readonly<Record<string, string>> = {
  'João Pedro': 'João Pedro (footballer, born 2001)',
  'Anthony Gordon': 'Anthony Gordon (footballer)',
};

/** One look-up per player per visit; null once we know there is no photo. */
const photos = new Map<string, Promise<string | null>>();

const photoOf = (name: string): Promise<string | null> => {
  const known = photos.get(name);
  if (known) return known;
  const title = encodeURIComponent((PAGE[name] ?? name).replaceAll(' ', '_'));
  const look = fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${title}`)
    .then((response) => (response.ok ? response.json() : null))
    .then((page: unknown) => {
      if (typeof page !== 'object' || page === null || !('thumbnail' in page)) return null;
      const { thumbnail } = page;
      return typeof thumbnail === 'object' && thumbnail !== null && 'source' in thumbnail && typeof thumbnail.source === 'string'
        ? thumbnail.source
        : null;
    })
    .catch(() => null);
  photos.set(name, look);
  return look;
};

const initialsOf = (name: string): string =>
  name
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('');

/** A player's face in a circle, from his Wikipedia photo, or his initials until it loads or if there isn't one. */
export const PlayerFace = ({ player, className }: { readonly player: Footballer; readonly className?: string }) => {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let isCurrent = true;
    void photoOf(player.name).then((url) => {
      if (isCurrent) setSrc(url);
    });
    return () => {
      isCurrent = false;
    };
  }, [player.name]);

  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center overflow-hidden rounded-full bg-pitch font-bold text-chalk ring-2 ring-line',
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="lazy" className="size-full object-cover object-top" />
      ) : (
        <span aria-hidden="true">{initialsOf(player.name)}</span>
      )}
    </span>
  );
};
