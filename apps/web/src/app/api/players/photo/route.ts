import type { NextRequest } from 'next/server';
import { findContender, playerPhoto } from '@/lib/players/server-photos';

/** A footballer's photo, saved the first time anyone looks at it. */
export const GET = async (request: NextRequest) => {
  const name = request.nextUrl.searchParams.get('name') ?? '';
  const club = request.nextUrl.searchParams.get('club') ?? '';
  if (!name || !club || name.length > 60 || club.length > 60) return new Response(null, { status: 404 });
  try {
    const photo = await playerPhoto(findContender(name, club) ?? { name, club, unlisted: true });
    if (!photo) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(photo.bytes), {
      headers: {
        'Content-Type': photo.contentType,
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
      },
    });
  } catch (cause) {
    // Quota used up or the provider is down: the page does without and asks again next visit.
    // eslint-disable-next-line no-console
    console.error('Player photo not available', cause instanceof Error ? cause.message : cause);
    return new Response(null, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
};
