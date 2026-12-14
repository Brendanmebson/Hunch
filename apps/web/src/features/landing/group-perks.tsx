import type { GroupCrest } from '@hunch/scoring';
import type { ReactNode } from 'react';
import { CrestArt } from '@/components/group-crest';
import { PERKS_SECTION } from './content';
import { Reveal } from './reveal';
import { PersonAvatar, PersonName } from './sample-person';
import { SectionHeading } from './section-heading';

const CRESTS: readonly GroupCrest[] = [
  { shape: 'shield', colour: '#0d5c3a', letters: 'MC' },
  { shape: 'circle', colour: '#b8282b', letters: 'OFC' },
  { shape: 'hexagon', colour: '#1d4ed8', letters: '5S' },
];

const Perk = ({
  title,
  body,
  children,
}: {
  readonly title: string;
  readonly body: string;
  readonly children: ReactNode;
}) => (
  <article className="flex h-full flex-col rounded-xl bg-surface p-5 shadow-card">
    <h3 className="font-hero text-title font-extrabold italic">{title}</h3>
    <p className="mt-1 text-small text-mute">{body}</p>
    <div className="mt-5 flex flex-1 flex-col justify-center">{children}</div>
  </article>
);

export const GroupPerks = () => {
  const { scoring, crest, league } = PERKS_SECTION;
  return (
    <section aria-labelledby="perks-title" className="px-4 pt-20 sm:px-6 sm:pt-28">
      <SectionHeading id="perks-title" title={PERKS_SECTION.title} body={PERKS_SECTION.body} />
      <div className="mx-auto mt-10 grid max-w-[72rem] gap-3 md:grid-cols-3">
        <Reveal>
          <Perk title={scoring.title} body={scoring.body}>
            <dl className="grid gap-1.5">
              {scoring.rows.map((row) => (
                <div
                  key={row.market}
                  className="flex items-center justify-between rounded-lg bg-canvas px-3 py-2"
                >
                  <dt className="text-small font-semibold">{row.market}</dt>
                  <dd className="rounded-full bg-referee px-2.5 py-0.5 text-caption font-bold text-referee-ink tabular-nums">
                    ×{row.times}
                  </dd>
                </div>
              ))}
            </dl>
          </Perk>
        </Reveal>
        <Reveal delay={0.08}>
          <Perk title={crest.title} body={crest.body}>
            <div className="flex justify-center gap-4">
              {CRESTS.map((item) => (
                <CrestArt key={item.letters} crest={item} className="size-20" />
              ))}
            </div>
          </Perk>
        </Reveal>
        <Reveal delay={0.16}>
          <Perk title={league.title} body={league.body}>
            <ol className="divide-y divide-line">
              {league.rows.map((row, index) => (
                <li key={row.who} className="flex items-center gap-3 py-2.5 text-small">
                  <span className="w-4 text-mute tabular-nums">{index + 1}</span>
                  <PersonAvatar who={row.who} className="size-6" />
                  <span className="flex-1 font-semibold">
                    <PersonName who={row.who} />
                  </span>
                  <span className="font-display text-body font-bold tabular-nums">{row.points} pts</span>
                </li>
              ))}
            </ol>
          </Perk>
        </Reveal>
      </div>
    </section>
  );
};
