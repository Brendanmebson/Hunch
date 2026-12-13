import { CONTACT_EMAIL } from '@/lib/site';
import { LEGAL_UPDATED, type LegalSection } from './legal-content';
import { PageHero } from './page-hero';

type LegalPageProps = {
  readonly title: string;
  readonly intro: string;
  readonly sections: readonly LegalSection[];
};

export const LegalPage = ({ title, intro, sections }: LegalPageProps) => (
  <>
    <PageHero title={title} body={intro} />
    <article className="mx-auto max-w-[44rem] px-4 pt-12 pb-20 sm:px-6">
      <p className="text-caption text-mute">Last updated {LEGAL_UPDATED}</p>
      {sections.map((section) => (
        <section key={section.heading} className="mt-8">
          <h2 className="font-display text-heading font-bold">{section.heading}</h2>
          {section.paragraphs.map((text) => (
            <p key={text} className="mt-2 text-body leading-relaxed text-ink/80">
              {text}
            </p>
          ))}
        </section>
      ))}
      {CONTACT_EMAIL ? (
        <p className="mt-10 text-body">
          Questions or requests:{' '}
          <a className="font-semibold underline underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </p>
      ) : null}
    </article>
  </>
);
