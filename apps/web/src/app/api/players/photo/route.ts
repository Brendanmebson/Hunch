import type { NextRequest } from 'next/server';
import { findContender, playerPhoto } from '@/lib/players/server-photos';

/** A season award contender's photo, saved the first time it's asked for. */
export const GET = async (request: NextRequest) => {
  const name = request.nextUrl.searchParams.get('name') ?? '';
  const club = request.nextUrl.searchParams.get('club') ?? '';
  const contender = findContender(name, club);
  if (!contender) return new Response(null, { status: 404 });
  try {
    const photo = await playerPhoto(contender);
    if (!photo) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(photo.bytes), {
      headers: {
        'Content-Type': photo.contentType,
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
      },
    });
  } catch (cause) {
    // Quota used up or the provider is down: the page shows initials and asks again next visit.
    // eslint-disable-next-line no-console
    console.error('Player photo not available', cause instanceof Error ? cause.message : cause);
    return new Response(null, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
};
