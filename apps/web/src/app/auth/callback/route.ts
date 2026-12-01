import { NextResponse } from 'next/server';
import { safeNextPath } from '@/features/auth/next-path';
import { appConfig } from '@/lib/config';
import { createServerSupabase } from '@/lib/supabase/server';

/** Google sign-in comes back here with a one-time code, swapped for a session cookie. */
export const GET = async (request: Request) => {
  const { searchParams, origin } = new URL(request.url);
  const next = safeNextPath(searchParams.get('next'));
  const code = searchParams.get('code');

  if (appConfig.dataSource === 'supabase' && code) {
    const supabase = await createServerSupabase(appConfig.supabase);
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}/login?error=google&next=${encodeURIComponent(next)}`);
};
