import { Reveal } from './reveal';

type PageHeroProps = { readonly title: string; readonly body: string };

/** The intro at the top of a marketing page: the landing's heavy italic heading, with one line under it. */
export const PageHero = ({ title, body }: PageHeroProps) => (
  <section aria-labelledby="page-title" className="px-4 pt-16 text-center sm:px-6 sm:pt-24">
    <Reveal className="mx-auto max-w-[46rem]">
      <h1
        id="page-title"
        className="font-hero text-page leading-[1.02] font-extrabold tracking-[-0.015em] italic"
      >
        {title}
      </h1>
      <p className="mx-auto mt-4 max-w-[34rem] text-body leading-snug text-ink/75">{body}</p>
    </Reveal>
  </section>
);
