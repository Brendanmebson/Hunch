import { inkOn } from '@hunch/ui-tokens';
import Image from 'next/image';
import type { CSSProperties } from 'react';

/** The kit colour, exposed so the Retro crests look can stripe it (see globals.css). */
type CrestStyle = CSSProperties & { readonly '--crest-colour': string };
import { clubLogoFor } from '@/lib/football-logos';
import { cn } from '@/lib/cn';

/** Up to three letters: initials for multi-word names ("Aston Villa" → "AV"), else the first three. */
export const crestInitials = (teamName: string): string => {
  const words = teamName.replace('.', '').split(' ').filter(Boolean);
  const initials = words.length > 1 ? words.map((word) => word[0] ?? '').join('') : teamName.slice(0, 3);
  return initials.toUpperCase().slice(0, 3);
};

type CrestProps = {
  readonly teamName: string;
  /** Kit colour for the fallback badge when there's no crest file for the club. */
  readonly colour: string;
  /** Crest from the football data feed. Wins over the files in public/crests. */
  readonly logoUrl?: string | undefined;
  readonly className?: string;
};

/**
 * The club's real crest on a white plate, so dark marks (Tottenham, Fulham) stay visible
 * on coloured bands. The logo sits in an inset box: percentage padding would be measured
 * against the parent's width. Clubs without a file get a kit-colour badge with initials.
 */
export const Crest = ({ teamName, colour, logoUrl, className }: CrestProps) => {
  const logo = logoUrl ?? clubLogoFor(teamName);
  if (logo !== undefined) {
    const plateStyle: CrestStyle = { '--crest-colour': colour };
    return (
      <span
        aria-hidden="true"
        style={plateStyle}
        className={cn('hunch-crest relative block shrink-0 rounded-full bg-white', className)}
      >
        <span className="absolute inset-[14%]">
          {/* The optimizer refuses SVGs, and football-data.org serves many crests as SVG. */}
          <Image
            src={logo}
            alt=""
            fill
            sizes="64px"
            unoptimized={logo.endsWith('.svg')}
            className="object-contain"
          />
        </span>
      </span>
    );
  }

  const style: CrestStyle = { backgroundColor: colour, color: inkOn(colour), '--crest-colour': colour };
  return (
    <span
      aria-hidden="true"
      style={style}
      className={cn(
        'hunch-crest grid shrink-0 place-items-center rounded-full font-display font-bold shadow-[inset_0_-4px_0_rgb(0_0_0/0.19),0_0_0_2px_rgb(255_255_255/0.7)]',
        className,
      )}
    >
      {crestInitials(teamName)}
    </span>
  );
};

type LeagueLogoProps = { readonly src: string; readonly className?: string };

/** A league logo on a white plate, for the same reason as crests. */
export const LeagueLogo = ({ src, className }: LeagueLogoProps) => (
  <span aria-hidden="true" className={cn('relative block shrink-0 rounded-md bg-white', className)}>
    <span className="absolute inset-[12%]">
      <Image src={src} alt="" fill sizes="96px" className="object-contain" />
    </span>
  </span>
);
