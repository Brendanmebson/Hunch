import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import type { SupabaseConnection } from '@hunch/supabase';
import { DEMO_SESSION_COOKIE } from '@/features/auth/auth-service';
import { safeNextPath } from '@/features/auth/next-path';
import { appConfig } from '@/lib/config';

/** Refreshes the Supabase session cookies on the response and reports whether someone is signed in. */
const refreshSupabaseSession = async (
  connection: SupabaseConnection,
  request: NextRequest,
  response: NextResponse,
): Promise<boolean> => {
  const supabase = createServerClient(connection.url, connection.publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, cacheHeaders) => {
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        for (const [header, value] of Object.entries(cacheHeaders)) response.headers.set(header, value);
      },
    },
  });
  // getClaims checks the token's signature against the project's cached public
  // key, so most requests need no round trip to Supabase.
  const { data } = await supabase.auth.getClaims();
  return data !== null;
};

const isSignedIn = (request: NextRequest, response: NextResponse): Promise<boolean> | boolean =>
  appConfig.dataSource === 'seed'
    ? request.cookies.has(DEMO_SESSION_COOKIE)
    : refreshSupabaseSession(appConfig.supabase, request, response);

/**
 * A redirect that keeps whatever the session refresh wrote. Without this the
 * browser would hold on to a refresh token Supabase has already rotated, and
 * the next request would sign the player out.
 */
const redirectKeepingSession = (destination: URL, refreshed: NextResponse): NextResponse => {
  const redirect = NextResponse.redirect(destination);
  for (const cookie of refreshed.cookies.getAll()) redirect.cookies.set(cookie);
  for (const header of ['cache-control', 'expires', 'pragma']) {
    const value = refreshed.headers.get(header);
    if (value) redirect.headers.set(header, value);
  }
  return redirect;
};

/** App screens need a signed-in player; the login screen sends signed-in players on to the app. */
export const proxy = async (request: NextRequest) => {
  const response = NextResponse.next({ request });
  const signedIn = await isSignedIn(request, response);
  const { pathname, search } = request.nextUrl;
  const onLogin = pathname === '/login';

  if (onLogin && signedIn) {
    const next = safeNextPath(request.nextUrl.searchParams.get('next'));
    return redirectKeepingSession(new URL(next, request.url), response);
  }
  if (!onLogin && !signedIn) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', `${pathname}${search}`);
    return redirectKeepingSession(loginUrl, response);
  }
  return response;
};

export const config = {
  matcher: [
    '/login',
    '/welcome',
    '/today/:path*',
    '/live',
    '/home/:path*',
    // Only the page itself: /leagues/<logo>.png lives in public/ and must not be redirected to login.
    '/leagues',
    '/match/:path*',
    '/season/:path*',
    '/chat/:path*',
    '/u/:path*',
    '/profile',
    '/groups/:path*',
    '/group/:path*',
    '/table/:path*',
    '/shop/:path*',
    '/quiz',
    '/missions',
    '/settings',
    '/games/:path*',
  ],
};
