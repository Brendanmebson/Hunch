import { LeagueLogo } from '@/components/crest';
import { LEAGUE_LOGOS, type LeagueName } from '@/lib/football-logos';
import { cn } from '@/lib/cn';
import { LEAGUE_STRIP } from './content';
import styles from './landing.module.css';

/**
 * Each half of the track repeats the leagues this many times, so a half (about 5,600px)
 * is always wider than the screen and the loop's seam never shows.
 */
const REPEATS_PER_HALF = 2;

const HALF = Array.from({ length: REPEATS_PER_HALF }, () => LEAGUE_STRIP.leagues).flat();

const LeagueChip = ({ league }: { readonly league: LeagueName }) => (
  <li className="flex h-14 shrink-0 items-center gap-3 rounded-xl bg-surface py-2 pr-5 pl-2 shadow-card">
    <LeagueLogo src={LEAGUE_LOGOS[league]} className="size-10" />
    <span className="text-small font-semibold whitespace-nowrap">{league}</span>
  </li>
);

const TrackHalf = () => (
  <ul className="flex shrink-0 items-center gap-3 pr-3">
    {HALF.map((league, index) => (
      <LeagueChip key={`${league}-${index}`} league={league} />
    ))}
  </ul>
);

/**
 * An endless carousel of the leagues on Hunch, right under the hero. It pauses on hover.
 * Screen readers get one plain list; under reduced motion that list is what shows.
 */
export const LeagueStrip = () => (
  <section aria-label={LEAGUE_STRIP.label} className="py-10 sm:py-14">
    <p className="mb-4 text-center text-micro font-semibold tracking-wide text-mute uppercase">
      {LEAGUE_STRIP.label}
    </p>
    <ul className={cn(styles.staticList, 'flex-wrap items-center justify-center gap-3 px-4')}>
      {LEAGUE_STRIP.leagues.map((league) => (
        <LeagueChip key={league} league={league} />
      ))}
    </ul>
    <div className={styles.marquee} aria-hidden="true">
      <div className={styles.marqueeTrack}>
        <TrackHalf />
        <TrackHalf />
      </div>
    </div>
  </section>
);
