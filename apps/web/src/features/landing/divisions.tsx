import { divisionName } from '@hunch/scoring';
import { DivisionBadge } from '@/components/progress-icons';
import { cn } from '@/lib/cn';
import { DIVISIONS_SECTION } from './content';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

/** The five divisions as a ladder, top flight first. The top rung is the goal, so it gets the pitch colour. */
export const Divisions = () => (
  <section
    aria-labelledby="divisions-title"
    className="mx-2 mt-20 rounded-xxl bg-surface px-3 py-12 sm:mx-6 sm:mt-28 sm:px-6 sm:py-16 lg:mx-8"
  >
    <SectionHeading id="divisions-title" title={DIVISIONS_SECTION.title} body={DIVISIONS_SECTION.body} />
    <ol className="mx-auto mt-10 grid max-w-[40rem] gap-2">
      {DIVISIONS_SECTION.rungs.map((rung, index) => {
        const isTop = index === 0;
        return (
          <li key={rung.tier}>
            <Reveal
              delay={index * 0.06}
              className={cn(
                'flex items-center gap-4 rounded-xl p-4 sm:p-5',
                isTop ? 'bg-pitch text-chalk' : 'bg-canvas',
              )}
            >
              <DivisionBadge tier={rung.tier} className="h-12 w-10 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block font-hero text-title leading-tight font-extrabold italic">
                  {divisionName(rung.tier)}
                </span>
                <span className={cn('block text-small', isTop ? 'text-chalk/75' : 'text-mute')}>
                  {rung.note}
                </span>
              </span>
              <span
                className={cn(
                  'font-hero text-[2.5rem] leading-none font-extrabold italic tabular-nums',
                  isTop ? 'text-referee' : 'text-ink/20',
                )}
                aria-hidden="true"
              >
                {rung.tier}
              </span>
            </Reveal>
          </li>
        );
      })}
    </ol>
  </section>
);
