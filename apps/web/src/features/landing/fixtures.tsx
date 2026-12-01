import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Crest, LeagueLogo } from '@/components/crest';
import { LEAGUE_LOGOS } from '@/lib/football-logos';
import { FIXTURES_SECTION, HERO, SAMPLE_FIXTURES, type SampleFixture } from './content';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

const SPLIT_TONES = ['bg-pitch', 'bg-draw/50', 'bg-referee'] as const;

const SplitBar = ({ fixture }: { readonly fixture: SampleFixture }) => {
  const [home, draw, away] = fixture.split;
  const summary = `${fixture.home.name} ${home}%, draw ${draw}%, ${fixture.away.name} ${away}%`;
  return (
    <div>
      <div role="img" aria-label={summary} className="flex h-2 gap-0.5 overflow-hidden rounded-full">
        {fixture.split.map((share, index) => (
          <span key={index} className={SPLIT_TONES[index]} style={{ width: `${share}%` }} />
        ))}
      </div>
      <div aria-hidden="true" className="mt-1.5 flex justify-between text-micro text-mute tabular-nums">
        <span>Home {home}%</span>
        <span>Draw {draw}%</span>
        <span>Away {away}%</span>
      </div>
    </div>
  );
};

const TeamRow = ({ name, colour }: { readonly name: string; readonly colour: string }) => (
  <div className="flex min-w-0 items-center gap-3">
    <Crest teamName={name} colour={colour} className="size-9 text-caption ring-1 ring-line" />
    <span className="truncate text-body font-semibold">{name}</span>
  </div>
);

const FixtureCard = ({ fixture }: { readonly fixture: SampleFixture }) => (
  <article
    aria-label={`${fixture.home.name} v ${fixture.away.name}`}
    className="flex h-full flex-col rounded-xl bg-surface p-4 shadow-card"
  >
    <header className="flex items-center gap-2 text-caption text-mute">
      <LeagueLogo src={LEAGUE_LOGOS[fixture.league]} className="size-6 rounded-sm" />
      <span className="mr-auto truncate">{fixture.league}</span>
      <time className="rounded-md bg-soft px-2 py-0.5 font-semibold text-ink tabular-nums">
        {fixture.kickoff}
      </time>
    </header>
    <div className="my-4 grid gap-2.5">
      <TeamRow {...fixture.home} />
      <TeamRow {...fixture.away} />
    </div>
    <SplitBar fixture={fixture} />
    <p className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3 text-caption">
      <span className="truncate font-semibold text-pick">{fixture.topCall}</span>
      <span className="shrink-0 text-mute tabular-nums">{fixture.calls} calls</span>
    </p>
  </article>
);

export const Fixtures = () => (
  <section aria-labelledby="fixtures-title" className="px-4 pt-20 sm:px-6 sm:pt-28">
    <SectionHeading id="fixtures-title" title={FIXTURES_SECTION.title} body={FIXTURES_SECTION.body} />
    <ul className="mx-auto mt-10 grid max-w-[72rem] gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {SAMPLE_FIXTURES.map((fixture, index) => (
        <li key={fixture.id}>
          <Reveal delay={(index % 3) * 0.06} className="h-full">
            <FixtureCard fixture={fixture} />
          </Reveal>
        </li>
      ))}
    </ul>
    <div className="mt-8 flex justify-center">
      <Button asChild variant="contrast" size="lg" className="rounded-full">
        <Link href={HERO.ctaHref}>
          {FIXTURES_SECTION.cta}
          <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </div>
  </section>
);
