import { Plus } from 'lucide-react';
import { FAQ_SECTION } from './content';
import { SectionHeading } from './section-heading';

/** Native details/summary: keyboard and screen-reader support for free, and it works without JavaScript. */
export const Faq = () => (
  <section id="faq" aria-labelledby="faq-title" className="scroll-mt-6 px-4 pt-20 sm:px-6 sm:pt-28">
    <SectionHeading id="faq-title" title={FAQ_SECTION.title} />
    <div className="mx-auto mt-10 grid max-w-[46rem] gap-2">
      {FAQ_SECTION.items.map((item) => (
        <details key={item.question} className="group rounded-xl bg-surface shadow-card">
          <summary className="flex min-h-14 cursor-pointer list-none items-center gap-4 px-5 py-4 text-body font-semibold [&::-webkit-details-marker]:hidden">
            <span className="mr-auto">{item.question}</span>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-soft transition-transform duration-200 ease-out group-open:rotate-45">
              <Plus aria-hidden="true" className="size-4" />
            </span>
          </summary>
          <p className="px-5 pb-5 text-small leading-relaxed text-mute">{item.answer}</p>
        </details>
      ))}
    </div>
  </section>
);
