import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { MatchScreen } from '@/features/match/match-screen';

export const metadata: Metadata = pageMetadata({
  title: 'Match',
  description: 'Call this match with your group before kick-off.',
  index: false,
});

type MatchPageProps = { readonly params: Promise<{ id: string }> };

const MatchPage = async ({ params }: MatchPageProps) => {
  const { id } = await params;
  return <MatchScreen fixtureId={id} />;
};

export default MatchPage;
