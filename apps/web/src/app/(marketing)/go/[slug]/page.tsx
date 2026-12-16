import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { pageMetadata } from '@/features/share/page-metadata';
import { isPublicPageSlug, PUBLIC_PAGES, type PublicPageSlug } from '@/features/share/public-pages';

type GoPageProps = { readonly params: Promise<{ slug: string }> };

export const generateStaticParams = () => Object.keys(PUBLIC_PAGES).map((slug) => ({ slug }));

const pageFor = async ({ params }: GoPageProps) => {
  const { slug } = await params;
  return isPublicPageSlug(slug) ? PUBLIC_PAGES[slug satisfies PublicPageSlug] : null;
};

export const generateMetadata = async (props: GoPageProps): Promise<Metadata> => {
  const page = await pageFor(props);
  if (!page) return { title: 'Page not found', robots: { index: false } };
  return pageMetadata({
    title: page.title,
    description: page.description,
    badge: page.badge,
    kind: (await props.params).slug,
    index: false,
  });
};

/** Shared links to an app page open here, so the preview works without an account. The app opens from the button. */
const GoPage = async (props: GoPageProps) => {
  const page = await pageFor(props);
  if (!page) notFound();
  return (
    <section className="mx-auto max-w-[34rem] px-4 pt-16 pb-24 text-center sm:pt-24">
      <p className="mx-auto inline-block rounded-full bg-referee px-4 py-1.5 text-small font-bold text-referee-ink">
        {page.badge}
      </p>
      <h1 className="mt-5 font-hero text-page leading-[1.02] font-extrabold break-words italic">{page.title}</h1>
      <p className="mt-4 text-body text-ink/75">{page.description}</p>
      <Button asChild size="lg" className="mt-6 rounded-full">
        <Link href={page.appPath}>Open in Hunch</Link>
      </Button>
    </section>
  );
};

export default GoPage;
