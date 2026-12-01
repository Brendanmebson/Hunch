'use client';

import { Check } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useCountry } from '@/components/country-provider';
import { formatPrice, type Country } from '@/lib/countries';
import { cn } from '@/lib/cn';
import { PRICING_SECTION } from './content';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

type Plan = (typeof PRICING_SECTION.plans)[number];

const PLAN_HREFS: Record<Plan['id'], string> = {
  free: '/today',
  pro: '/shop?plan=pro',
  group: '/shop?plan=group',
};

const monthlyPrice = (plan: Plan, country: Country): number =>
  plan.id === 'free' ? 0 : country.prices[plan.id];

const PlanCard = ({ plan, country }: { readonly plan: Plan; readonly country: Country }) => (
  <article
    aria-labelledby={`plan-${plan.id}`}
    className={cn(
      'relative flex h-full flex-col rounded-xl p-6',
      plan.featured ? 'bg-pitch-night text-chalk shadow-float' : 'bg-surface shadow-card',
    )}
  >
    {plan.featured ? (
      <span className="absolute top-5 right-5 rounded-full bg-referee px-2.5 py-1 text-micro font-bold text-referee-ink">
        Most picked
      </span>
    ) : null}
    <h3 id={`plan-${plan.id}`} className="font-hero text-title font-extrabold uppercase italic">
      {plan.name}
    </h3>
    <p className="mt-4 flex items-baseline gap-2">
      <span className="font-hero text-[2.75rem] leading-none font-extrabold italic tabular-nums">
        {formatPrice(country, monthlyPrice(plan, country))}
      </span>
      <span className="text-small opacity-70">{plan.period}</span>
    </p>
    <ul className="mt-6 mb-8 grid gap-2.5 text-small">
      {plan.features.map((feature) => (
        <li key={feature} className="flex gap-2.5">
          <Check
            aria-hidden="true"
            className={cn('mt-0.5 size-4 shrink-0', plan.featured ? 'text-referee' : 'text-pick')}
          />
          {feature}
        </li>
      ))}
    </ul>
    <Button
      asChild
      size="lg"
      variant={plan.featured ? 'primary' : 'contrast'}
      className={cn(
        'mt-auto rounded-full',
        plan.featured && 'bg-referee text-referee-ink hover:bg-referee/90',
      )}
    >
      <Link href={PLAN_HREFS[plan.id]}>{plan.cta}</Link>
    </Button>
  </article>
);

export const Pricing = () => {
  const { country } = useCountry();
  return (
    <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-6 px-4 pt-20 sm:px-6 sm:pt-28">
      <SectionHeading id="pricing-title" title={PRICING_SECTION.title} body={PRICING_SECTION.body} />
      <ul className="mx-auto mt-10 grid max-w-[64rem] gap-3 md:grid-cols-3 md:items-stretch">
        {PRICING_SECTION.plans.map((plan, index) => (
          <li key={plan.id}>
            <Reveal delay={index * 0.08} className="h-full">
              <PlanCard plan={plan} country={country} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
};
