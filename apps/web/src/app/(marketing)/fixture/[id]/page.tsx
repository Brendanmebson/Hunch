import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { pageMetadata } from '@/features/share/page-metadata';
import { fixtureForPreview } from '@/lib/football/match-preview';

type FixturePageProps = { readonly params: Promise<{ id: string }> };

const fixtureOf = async ({ params }: FixturePageProps) => fixtureForPreview(decodeURIComponent((await params).id));

export const generateMetadata = async (props: FixturePageProps): Promise<Metadata> => {
  const fixture = await fixtureOf(props);
  return pageMetadata({
    title: fixture ? `${fixture.home.name} v ${fixture.away.name}` : 'Call this match on Hunch',
    description: 'Call it with your group before kick-off.',
    badge: fixture?.league ?? '',
    kind: 'match',
    ...(fixture ? { colours: [fixture.home.colour, fixture.away.colour] as const } : {}),
    index: false,
  });
};

/** Shared match links open here, so the preview in WhatsApp shows the teams. Calling happens inside the app. */
const FixturePage = async (props: FixturePageProps) => {
  const fixture = await fixtureOf(props);
  const { id } = await props.params;
  return (
    <section className="mx-auto max-w-[34rem] px-4 pt-16 pb-24 text-center sm:pt-24">
      {fixture ? <p className="text-small font-semibold text-mute">{fixture.league}</p> : null}
      <h1 className="mt-2 font-hero text-page leading-[1.02] font-extrabold break-words italic">
        {fixture ? `${fixture.home.name} v ${fixture.away.name}` : 'Call this match'}
      </h1>
      <p className="mt-4 text-body text-ink/75">
        Call it with your group before kick-off. No odds, no stakes.
      </p>
      <Button asChild size="lg" className="mt-6 rounded-full">
        <Link href={`/match/${id}`}>Make your call</Link>
      </Button>
    </section>
  );
};

export default FixturePage;
