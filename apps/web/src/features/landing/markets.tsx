import { FlagTriangleRight, Goal, Star } from 'lucide-react';
import Image from 'next/image';
import { Crest } from '@/components/crest';
import { MARKETS_SECTION, type PickPart } from './content';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

type PickIconName = Extract<PickPart, { kind: 'icon' }>['icon'];

const PickIcon = ({ icon }: { readonly icon: PickIconName }) => {
  switch (icon) {
    case 'goal':
      return <Goal className="size-7 sm:size-9" strokeWidth={2.5} />;
    case 'corner':
      return <FlagTriangleRight className="size-7 sm:size-9" strokeWidth={2.5} />;
    case 'header':
      return <Star className="size-7 sm:size-9" strokeWidth={2.5} />;
    case 'red-card':
      return (
        <span className="block h-7 w-5 rotate-6 sm:h-9 sm:w-6 rounded-[3px] bg-[#d7263d] shadow-[0_1px_0_rgb(0_0_0/0.25)]" />
      );
  }
};

const PickPiece = ({ part }: { readonly part: PickPart }) => {
  switch (part.kind) {
    case 'club':
      return <Crest teamName={part.name} colour={part.colour} className="size-7 sm:size-9" />;
    case 'face':
      return (
        <span className="relative block size-7 shrink-0 sm:size-9 overflow-hidden rounded-full bg-chalk">
          <Image src={part.src} alt="" fill sizes="36px" className="object-cover object-top" />
        </span>
      );
    case 'icon':
      return <PickIcon icon={part.icon} />;
    case 'big':
      return (
        <span className="font-hero text-2xl leading-none sm:text-4xl font-black tracking-tight tabular-nums italic">
          {part.text}
        </span>
      );
    case 'word':
      return <span className="text-sm leading-none font-extrabold uppercase sm:text-base">{part.text}</span>;
  }
};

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
          loading="eager"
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
            <span
              role="img"
              aria-label={category.example}
              className="flex w-full items-center gap-1.5 rounded-md bg-referee px-2 py-2 sm:gap-2.5 sm:px-3 sm:py-3 text-referee-ink"
            >
              {category.pick.map((part, partIndex) => (
                <PickPiece key={partIndex} part={part} />
              ))}
            </span>
          </Reveal>
        </li>
      ))}
    </ul>
  </section>
);
