import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { LEAGUE_LOGOS, type LeagueName } from '@/lib/football-logos';
import { LEAGUES_SECTION } from './content';
import { Reveal } from './reveal';

/** A wavy-edged badge outline (14 scallops), in a 100 × 100 box. */
const SCALLOP_PATH = (() => {
  const points = 168;
  const scallops = 14;
  const commands: string[] = [];
  for (let step = 0; step <= points; step++) {
    const angle = (step / points) * Math.PI * 2;
    const radius = 46 + 3.2 * Math.cos(angle * scallops);
    const x = (50 + radius * Math.cos(angle)).toFixed(2);
    const y = (50 + radius * Math.sin(angle)).toFixed(2);
    commands.push(`${step ? 'L' : 'M'}${x} ${y}`);
  }
  return `${commands.join('')}Z`;
})();

type Badge = {
  readonly league: LeagueName;
  readonly tone: 'pitch' | 'referee';
  /** Position in px on a 1000px-wide frame, measured from landing2.png. */
  readonly left: number;
  readonly top: number;
};

const BADGES: readonly Badge[] = [
  { league: 'Premier League', tone: 'pitch', left: -5, top: 0 },
  { league: 'La Liga', tone: 'referee', left: 145, top: 90 },
  { league: 'Serie A', tone: 'pitch', left: 330, top: 175 },
  { league: 'Champions League', tone: 'referee', left: 517, top: 175 },
  { league: 'Bundesliga', tone: 'pitch', left: 703, top: 90 },
  { league: 'Ligue 1', tone: 'referee', left: 890, top: 0 },
];

const BADGE_SIZE = 158;
/** Badge tops span 0–175 on a 1000-wide frame; the frame is tall enough for the lowest badge plus its tooltip. */
const FRAME = { width: 1000, height: 175 + BADGE_SIZE + 40 } as const;

const percent = (value: number, total: number): string => `${(value / total) * 100}%`;

const LeagueBadge = ({ badge }: { readonly badge: Badge }) => (
  <Link
    href={`/today?league=${encodeURIComponent(badge.league)}`}
    aria-label={`${badge.league} matches`}
    className="group absolute rounded-full transition-transform duration-200 ease-out hover:-rotate-6 focus-visible:-rotate-6 active:scale-95"
    style={{
      left: percent(badge.left, FRAME.width),
      top: percent(badge.top, FRAME.height),
      width: percent(BADGE_SIZE, FRAME.width),
    }}
  >
    <svg viewBox="0 0 100 100" className="block w-full" aria-hidden="true">
      <path
        d={SCALLOP_PATH}
        strokeWidth="1.2"
        className={badge.tone === 'pitch' ? 'fill-pitch' : 'fill-referee stroke-referee-deep'}
      />
    </svg>
    <span
      aria-hidden="true"
      className="absolute inset-[24%] rounded-full bg-white shadow-[0_4px_14px_rgb(0_0_0/0.18)]"
    >
      <span className="absolute inset-[16%]">
        <Image src={LEAGUE_LOGOS[badge.league]} alt="" fill sizes="96px" className="object-contain" />
      </span>
    </span>
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-[62%] left-[22%] flex translate-y-1 items-center gap-2 rounded-lg bg-contrast px-3.5 py-2.5 text-[max(13px,1.5cqw)] font-medium whitespace-nowrap text-contrast-ink opacity-0 shadow-card transition-[opacity,translate] duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
    >
      {badge.league} matches
      <ArrowUpRight className="size-[1.2em]" />
    </span>
  </Link>
);

export const Leagues = () => (
  <section
    id="leagues"
    aria-labelledby="leagues-title"
    className="scroll-mt-6 overflow-x-clip pt-16 pb-12 sm:pt-20"
  >
    <Reveal className="px-4 text-center">
      <h2 id="leagues-title" className="font-hero text-section font-extrabold tracking-[-0.015em] italic">
        {LEAGUES_SECTION.title}
      </h2>
      <p className="mx-auto mt-3 max-w-[30rem] text-body leading-snug text-ink/75">{LEAGUES_SECTION.body}</p>
    </Reveal>
    <div
      className="relative mt-8 [container-type:inline-size]"
      style={{
        width: 'max(100%, 540px)',
        left: '50%',
        translate: '-50% 0',
        aspectRatio: `${FRAME.width} / ${FRAME.height}`,
      }}
    >
      {BADGES.map((badge) => (
        <LeagueBadge key={badge.league} badge={badge} />
      ))}
    </div>
  </section>
);
