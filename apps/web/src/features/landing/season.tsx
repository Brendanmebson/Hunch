import { Crest, LeagueLogo } from '@/components/crest';
import { LEAGUE_LOGOS } from '@/lib/football-logos';
import { SEASON_SECTION } from './content';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

type SeasonLeague = (typeof SEASON_SECTION.leagues)[number];

const SeasonCard = ({ season }: { readonly season: SeasonLeague }) => (
  <article
    aria-label={`${season.league} season calls`}
    className="flex h-full flex-col rounded-xl bg-canvas p-4"
  >
    <header className="flex items-center gap-3">
      <LeagueLogo src={LEAGUE_LOGOS[season.league]} className="size-10" />
      <h3 className="font-hero text-title font-extrabold italic">{season.league}</h3>
    </header>

    <div className="mt-4 flex items-center gap-3 rounded-lg bg-surface p-3">
      <Crest teamName={season.winner.name} colour={season.winner.colour} className="size-12 text-small" />
      <div className="min-w-0 flex-1">
        <p className="text-micro text-mute">Group pick to win</p>
        <p className="truncate font-semibold">{season.winner.name}</p>
      </div>
      <p className="font-hero text-heading font-extrabold italic tabular-nums">{season.winner.share}%</p>
    </div>

    <dl className="mt-3 grid gap-3 text-small">
      <div className="flex items-center justify-between gap-3 rounded-lg bg-surface p-3">
        <dt className="text-mute">Golden Boot club</dt>
        <dd className="flex min-w-0 items-center gap-2 font-semibold">
          <Crest
            teamName={season.goldenBoot.name}
            colour={season.goldenBoot.colour}
            className="size-6 text-[0.55rem]"
          />
          <span className="truncate">{season.goldenBoot.name}</span>
        </dd>
      </div>
      <div className="flex items-center justify-between gap-3 rounded-lg bg-surface p-3">
        <dt className="text-mute">Top four</dt>
        <dd className="flex -space-x-1.5">
          {season.topFour.map((team) => (
            <span key={team.name} title={team.name} className="rounded-full ring-2 ring-surface">
              <Crest teamName={team.name} colour={team.colour} className="size-7 text-[0.55rem]" />
            </span>
          ))}
          <span className="sr-only">{season.topFour.map((team) => team.name).join(', ')}</span>
        </dd>
      </div>
    </dl>
  </article>
);

export const Season = () => (
  <section
    aria-labelledby="season-title"
    className="mx-2 mt-20 rounded-xxl bg-surface px-3 py-12 sm:mx-6 sm:mt-28 sm:px-6 sm:py-16 lg:mx-8"
  >
    <SectionHeading id="season-title" title={SEASON_SECTION.title} body={SEASON_SECTION.body} />
    <ul className="mx-auto mt-10 grid max-w-[72rem] gap-3 md:grid-cols-3">
      {SEASON_SECTION.leagues.map((season, index) => (
        <li key={season.league}>
          <Reveal delay={index * 0.08} className="h-full">
            <SeasonCard season={season} />
          </Reveal>
        </li>
      ))}
    </ul>
  </section>
);
