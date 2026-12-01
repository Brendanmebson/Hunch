import Image from 'next/image';
import { MARKETS_SECTION } from './content';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

/** The market categories from the markets engine, each with a sample pick, beside a match photo. */
export const Markets = () => (
  <section
    aria-labelledby="markets-title"
    className="mx-2 mt-20 grid gap-8 overflow-hidden rounded-xxl bg-pitch p-4 text-chalk sm:mx-6 sm:mt-28 sm:p-8 lg:mx-8 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-12 lg:p-12"
  >
    <div>
      <SectionHeading
        id="markets-title"
        title={MARKETS_SECTION.title}
        body={MARKETS_SECTION.body}
        align="start"
      />
      <Reveal delay={0.1} className="relative mt-8 hidden aspect-[4/3] overflow-hidden rounded-xl lg:block">
        <Image
          src="/landing/duel-low-angle.jpg"
          alt="Two players challenge for the ball on a sunlit pitch"
          fill
          sizes="(min-width: 1024px) 40vw, 1px"
          className="object-cover"
        />
      </Reveal>
    </div>
    <ul className="grid grid-cols-2 gap-2 sm:gap-3">
      {MARKETS_SECTION.categories.map((category, index) => (
        <li key={category.name}>
          <Reveal
            delay={index * 0.03}
            className="flex h-full flex-col justify-between gap-6 rounded-lg bg-chalk/[0.08] p-3 ring-1 ring-chalk/12 sm:p-4"
          >
            <span className="font-hero text-title font-extrabold uppercase italic">{category.name}</span>
            <span className="w-fit max-w-full truncate rounded-md bg-referee px-2.5 py-1 text-caption font-semibold text-referee-ink">
              {category.example}
            </span>
          </Reveal>
        </li>
      ))}
    </ul>
  </section>
);
