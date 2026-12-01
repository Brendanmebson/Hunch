import Image from 'next/image';
import { brand } from '@hunch/ui-tokens';
import { Crest } from '@/components/crest';
import { cn } from '@/lib/cn';
import type { Avatar as AvatarData } from './content';

type AvatarProps = { readonly avatar: AvatarData; readonly className?: string };

/** A round profile picture: a photo, a club crest, or a cartoon. Decorative; the name sits beside it. */
export const Avatar = ({ avatar, className }: AvatarProps) => {
  const frame = cn('relative block shrink-0 overflow-hidden rounded-full ring-1 ring-black/10', className);
  switch (avatar.kind) {
    case 'photo':
      return (
        <span aria-hidden="true" className={frame}>
          <Image
            src={avatar.src}
            alt=""
            fill
            sizes="48px"
            className="object-cover"
            style={avatar.focus === undefined ? undefined : { objectPosition: avatar.focus }}
          />
        </span>
      );
    case 'crest':
      return (
        <Crest
          teamName={avatar.club}
          colour={brand.pitch}
          className={cn('ring-1 ring-black/10', className)}
        />
      );
    case 'cartoon':
      // Small local SVGs: next/image won't optimise SVG, so they're served as they are.
      return (
        <span aria-hidden="true" className={cn(frame, 'bg-chalk')}>
          <Image src={avatar.src} alt="" fill unoptimized className="object-cover" />
        </span>
      );
  }
};
