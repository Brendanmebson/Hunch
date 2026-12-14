import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { HERO } from './content';
import { PhoneScreen } from './phone-preview';
import styles from './hero.module.css';

const PHOTOS = [
  {
    src: '/landing/striker-vertical.jpg',
    alt: 'A player in blue and white controls the ball on a green pitch',
    slot: styles.farLeft,
    delay: 0.15,
  },
  {
    src: '/landing/duel-low-angle.jpg',
    alt: 'Two players challenge for the ball on a sunlit pitch',
    slot: styles.midLeft,
    delay: 0.25,
  },
  {
    src: '/landing/friends-couch.jpg',
    alt: 'Three friends jump up from the sofa to celebrate a goal',
    slot: styles.midRight,
    delay: 0.3,
  },
  {
    src: '/landing/fan-face-paint.jpg',
    alt: 'A fan in face paint raises a fist in a crowd of supporters',
    slot: styles.farRight,
    delay: 0.2,
  },
] as const;

type EntranceStyle = CSSProperties & { '--enter-delay': string };

/** Staggered rise-in, done in CSS so the first screen never waits on JavaScript. */
const enterAfter = (seconds: number): EntranceStyle => ({ '--enter-delay': `${seconds}s` });

export const Hero = () => (
  // Fills the first screen under the header (about 5.25rem tall): the headline is centred
  // in the space left above the photo row, which sits on the bottom edge.
  <section
    aria-labelledby="hero-title"
    className="relative flex min-h-[calc(100svh-5.25rem)] flex-col overflow-x-clip"
  >
    <div className="flex flex-1 flex-col justify-center pt-16 pb-8 sm:pt-24 sm:pb-10">
      <h1
        id="hero-title"
        style={enterAfter(0)}
        className={cn(
          styles.enter,
          'relative z-10 mx-auto max-w-[14ch] px-4 text-center font-hero text-[2.5rem] leading-[1.04] sm:text-hero font-extrabold tracking-[-0.02em] text-ink italic sm:max-w-[25ch]',
        )}
      >
        {HERO.headline}
      </h1>
      {/* Phones have spare height above the photo row; wider screens don't, so this stays phone-only. */}
      <div style={enterAfter(0.1)} className={cn(styles.enter, 'mt-5 px-4 text-center sm:hidden')}>
        <p className="mx-auto max-w-[19rem] text-body leading-snug text-ink/75">{HERO.subline}</p>
        <Button asChild variant="contrast" size="lg" className="mt-6 rounded-full">
          <Link href={HERO.ctaHref}>{HERO.cta}</Link>
        </Button>
      </div>
    </div>

    <div className={cn(styles.stage, 'shrink-0 -mt-2 sm:-mt-8 lg:-mt-12')}>
      {PHOTOS.map((photo) => (
        <div
          key={photo.src}
          style={enterAfter(photo.delay)}
          className={cn(styles.enter, styles.photo, photo.slot)}
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            priority
            sizes="(min-width: 880px) 22vw, 200px"
            className="object-cover"
          />
        </div>
      ))}
      <div style={enterAfter(0.35)} className={cn(styles.enter, styles.phone)} aria-hidden="true">
        {/* Left: action button, volume up, volume down. Right: power. */}
        <SideButton side="left" top="6.2em" height="1.9em" />
        <SideButton side="left" top="9.4em" height="3.4em" />
        <SideButton side="left" top="13.4em" height="3.4em" />
        <SideButton side="right" top="10.4em" height="5.4em" />
        <PhoneScreen />
      </div>
    </div>
  </section>
);

type SideButtonProps = {
  readonly side: 'left' | 'right';
  readonly top: string;
  readonly height: string;
};

/** A hardware button on the phone's edge, sized in the phone's em units. */
const SideButton = ({ side, top, height }: SideButtonProps) => (
  <span
    className={cn(styles.sideButton, side === 'left' ? styles.sideButtonLeft : styles.sideButtonRight)}
    style={{ top, height }}
  />
);
