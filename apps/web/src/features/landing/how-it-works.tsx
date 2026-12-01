import { KeyRound, Lock, Trophy } from 'lucide-react';
import { STEPS_SECTION } from './content';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

const STEP_ICONS = [KeyRound, Lock, Trophy] as const;

/** Three numbered steps on a pitch-night band. */
export const HowItWorks = () => (
  <section
    id="how-it-works"
    aria-labelledby="steps-title"
    className="mx-2 mt-16 scroll-mt-6 rounded-xxl bg-pitch-night px-4 py-14 text-chalk sm:mx-6 sm:mt-20 sm:px-8 sm:py-20 lg:mx-8"
  >
    <SectionHeading id="steps-title" title={STEPS_SECTION.title} />
    <ol className="mx-auto mt-10 grid max-w-[72rem] gap-3 sm:mt-14 md:grid-cols-3 md:gap-4">
      {STEPS_SECTION.steps.map((step, index) => {
        const Icon = STEP_ICONS[index] ?? Trophy;
        return (
          <li key={step.title}>
            <Reveal
              delay={index * 0.08}
              className="flex h-full flex-col rounded-xl bg-chalk/[0.06] p-6 ring-1 ring-chalk/10"
            >
              <span className="font-hero text-[3.5rem] leading-none font-extrabold text-referee italic tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-6 font-hero text-heading leading-tight font-extrabold italic">
                {step.title}
              </h3>
              <p className="mt-2 mb-6 text-small leading-relaxed text-chalk/75">{step.body}</p>
              <span className="mt-auto inline-flex w-fit items-center gap-2 rounded-full bg-chalk px-3 py-1.5 text-caption font-semibold text-pitch-night">
                <Icon aria-hidden="true" className="size-3.5" />
                {step.detail}
              </span>
            </Reveal>
          </li>
        );
      })}
    </ol>
  </section>
);
