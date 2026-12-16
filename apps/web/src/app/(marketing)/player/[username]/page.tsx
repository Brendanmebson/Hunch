import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { pageMetadata } from '@/features/share/page-metadata';
import { clip } from '@/features/share/share-links';

type PlayerLandingProps = { readonly params: Promise<{ username: string }> };

const handleFrom = async ({ params }: PlayerLandingProps) =>
  `@${clip(decodeURIComponent((await params).username).toLowerCase().replace(/^@/, ''), 24)}`;

export const generateMetadata = async (props: PlayerLandingProps): Promise<Metadata> => {
  const handle = await handleFrom(props);
  return pageMetadata({
    title: handle,
    description: `${handle} is calling every match on Hunch. Think you can beat them?`,
    badge: 'Player',
    kind: 'player',
    index: false,
  });
};

/** Shared player links open here, so the preview works without an account. The profile opens from the button. */
const PlayerLandingPage = async (props: PlayerLandingProps) => {
  const handle = await handleFrom(props);
  return (
    <section className="mx-auto max-w-[34rem] px-4 pt-16 pb-24 text-center sm:pt-24">
      <p className="mx-auto inline-block rounded-full bg-referee px-4 py-1.5 text-small font-bold text-referee-ink">
        Player
      </p>
      <h1 className="mt-5 font-hero text-page leading-[1.02] font-extrabold break-words italic">{handle}</h1>
      <p className="mt-4 text-body text-ink/75">
        Calling every match on Hunch. Think you can beat them? No odds, no stakes.
      </p>
      <Button asChild size="lg" className="mt-6 rounded-full">
        <Link href={`/u/${encodeURIComponent(handle.slice(1))}`}>See their profile</Link>
      </Button>
    </section>
  );
};

export default PlayerLandingPage;
