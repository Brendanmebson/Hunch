import type { Metadata } from 'next';
import { MatchScreen } from '@/features/match/match-screen';

export const metadata: Metadata = { title: 'Match' };

type MatchPageProps = { readonly params: Promise<{ id: string }> };

const MatchPage = async ({ params }: MatchPageProps) => {
  const { id } = await params;
  return <MatchScreen fixtureId={id} />;
};

export default MatchPage;
