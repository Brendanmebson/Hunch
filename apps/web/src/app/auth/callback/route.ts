import type { HunchSupabaseClient } from '@hunch/supabase';
import { NextResponse } from 'next/server';
import { safeNextPath } from '@/features/auth/next-path';
import { appConfig } from '@/lib/config';
import { createServerSupabase } from '@/lib/supabase/server';

/**
 * Joins the account to Hunch if it's new, then sends a player without a username to
 * pick one first. A failure here only skips the shortcut: the app shell checks too.
 */
const destinationFor = async (supabase: HunchSupabaseClient, next: string): Promise<string> => {
  const { data } = await supabase.auth.getUser();
  if (!data.user || (await supabase.rpc('join_hunch')).error) return next;
  const profile = await supabase.from('profiles').select('username').eq('id', data.user.id).maybeSingle();
  return profile.data && profile.data.username === null ? `/welcome?next=${encodeURIComponent(next)}` : next;
};

/** Google sign-in comes back here with a one-time code, swapped for a session cookie. */
export const GET = async (request: Request) => {
  const { searchParams, origin } = new URL(request.url);
  const next = safeNextPath(searchParams.get('next'));
  const code = searchParams.get('code');

  if (appConfig.dataSource === 'supabase' && code) {
    const supabase = await createServerSupabase(appConfig.supabase);
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${await destinationFor(supabase, next)}`);
  }
  return NextResponse.redirect(`${origin}/login?error=google&next=${encodeURIComponent(next)}`);
};
