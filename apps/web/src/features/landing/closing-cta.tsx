import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CLOSING_CTA, HERO } from './content';
import { Reveal } from './reveal';

export const ClosingCta = () => (
  <section
    aria-labelledby="closing-title"
    className="relative mx-2 mt-20 mb-8 isolate overflow-hidden rounded-xxl bg-pitch-night px-6 pt-56 pb-14 text-center text-chalk sm:mx-6 sm:mt-28 sm:pt-72 sm:pb-16 lg:mx-8"
  >
    <Image
      src="/landing/goal-celebration.jpg"
      loading="eager"
      alt=""
      fill
      sizes="100vw"
      className="-z-10 object-cover object-top opacity-70 mix-blend-luminosity"
    />
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-gradient-to-t from-pitch-night via-pitch-night/75 to-transparent"
    />
    <Reveal className="mx-auto max-w-[36rem]">
      <h2
        id="closing-title"
        className="font-hero text-section leading-[1.05] font-extrabold tracking-[-0.015em] italic"
      >
        {CLOSING_CTA.title}
      </h2>
      <p className="mt-4 text-body text-chalk/80">{CLOSING_CTA.body}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg" className="rounded-full bg-referee text-referee-ink hover:bg-referee/90">
          <Link href={HERO.ctaHref}>
            {CLOSING_CTA.cta}
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
        <Button
          asChild
          size="lg"
          variant="ghost"
          className="rounded-full border-chalk/30 text-chalk hover:bg-chalk/10"
        >
          <Link href={CLOSING_CTA.secondaryHref}>{CLOSING_CTA.secondary}</Link>
        </Button>
      </div>
    </Reveal>
  </section>
);
