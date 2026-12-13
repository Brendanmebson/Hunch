import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cardFromParams, cardImagePath } from '@/features/share/share-links';

type SharePageProps = { readonly searchParams: Promise<Record<string, string | string[] | undefined>> };

export const generateMetadata = async ({ searchParams }: SharePageProps): Promise<Metadata> => {
  const card = cardFromParams(await searchParams);
  return {
    title: card.headline,
    description: card.sub,
    robots: { index: false },
    openGraph: { title: card.headline, description: card.sub, images: [cardImagePath(card)] },
    twitter: { card: 'summary_large_image', images: [cardImagePath(card)] },
  };
};

/** Where a shared result lands: the card, and a way to play. No account needed to see it. */
const SharePage = async ({ searchParams }: SharePageProps) => {
  const card = cardFromParams(await searchParams);
  return (
    <section className="mx-auto max-w-[34rem] px-4 pt-16 pb-24 text-center sm:pt-24">
      {card.badge ? (
        <p className="mx-auto inline-block rounded-full bg-referee px-4 py-1.5 text-small font-bold text-referee-ink">
          {card.badge}
        </p>
      ) : null}
      <h1 className="mt-5 font-hero text-page leading-[1.02] font-extrabold italic">{card.headline}</h1>
      {card.sub ? <p className="mt-3 text-body text-ink/75">{card.sub}</p> : null}
      <p className="mt-8 text-body text-ink/75">
        Think you can do better? Call the next match with your group.
      </p>
      <Button asChild size="lg" className="mt-5 rounded-full">
        <Link href="/today">Play Hunch</Link>
      </Button>
    </section>
  );
};

export default SharePage;
