'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/cn';

/** A small face beside a player pick. Takes no room when there's no photo to show. */
export const PickPhoto = ({ src, className }: { readonly src: string; readonly className?: string }) => {
  const [failed, setFailed] = useState<string | null>(null);
  if (failed === src) return null;
  return (
    <Image
      src={src}
      alt=""
      width={32}
      height={32}
      // Our own photo route takes a query string, which the image optimizer isn't set up for.
      unoptimized={src.startsWith('/')}
      onError={() => setFailed(src)}
      className={cn(
        'size-6 shrink-0 rounded-full bg-white object-cover outline-1 -outline-offset-1 outline-black/10',
        className,
      )}
    />
  );
};
