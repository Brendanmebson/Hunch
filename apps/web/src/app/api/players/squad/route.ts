import type { NextRequest } from 'next/server';
import { clubSquad } from '@/lib/players/server-photos';

/** A club's shirt numbers, fetched the first time someone looks and saved after that. */
export const GET = async (request: NextRequest) => {
  const club = request.nextUrl.searchParams.get('club') ?? '';
  if (!club || club.length > 60) return new Response(null, { status: 404 });
  try {
    const squad = await clubSquad(club);
    if (!squad.length) return new Response(null, { status: 404 });
    return Response.json(
      { players: squad.map(({ name, number }) => ({ name, number })) },
      { headers: { 'Cache-Control': 'public, max-age=3600' } },
    );
  } catch (cause) {
    // eslint-disable-next-line no-console
    console.error('Squad not available', cause instanceof Error ? cause.message : cause);
    return new Response(null, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
};
