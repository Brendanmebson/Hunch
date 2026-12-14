import type { HunchSupabaseClient } from '@hunch/supabase';
import type { AuthError as SupabaseAuthError, PostgrestError, User } from '@supabase/supabase-js';
import { AuthError, type AuthFailure, type AuthService, type HunchSession } from './auth-service';

const failureFrom = (error: SupabaseAuthError): AuthFailure => {
  if (error.status === 429) return 'rate_limited';
  if (error.code === 'otp_expired') return 'expired_code';
  if (error.code === 'invalid_credentials' || error.status === 400 || error.status === 403)
    return 'invalid_code';
  if (error.name === 'AuthRetryableFetchError') return 'network';
  return 'unknown';
};

/** set_username raises these by name; anything else is unexpected. */
const usernameFailureFrom = (error: PostgrestError): AuthFailure => {
  if (error.message.includes('username_taken')) return 'username_taken';
  if (error.message.includes('invalid_username')) return 'invalid_username';
  return 'unknown';
};

/** Kept on the account itself. Prefixed because other apps share these accounts. */
const TOUR_SEEN_FIELD = 'hunch_tour_seen';

type ProfileRow = { readonly username: string | null; readonly display_name: string };

/**
 * The project's accounts are shared with other apps, so a signed-in account becomes
 * a Hunch player here (profile, welcome coins, Global) rather than at sign-up, then
 * its Hunch profile is read. Safe to repeat: only the first call joins.
 */
const hunchSessionFor = async (supabase: HunchSupabaseClient, user: User): Promise<HunchSession> => {
  const joined = await supabase.rpc('join_hunch');
  if (joined.error) throw new AuthError('unknown', { cause: joined.error });
  const { data, error } = await supabase
    .from('profiles')
    .select('username, display_name')
    .eq('id', user.id)
    .maybeSingle<ProfileRow>();
  if (error) throw new AuthError('unknown', { cause: error });
  return {
    userId: user.id,
    displayName: data?.display_name ?? 'You',
    method: user.app_metadata.provider === 'google' ? 'google' : 'email',
    email: user.email ?? null,
    username: data?.username ?? null,
  };
};

/** Email codes and Google through Supabase Auth. */
export const createSupabaseAuthService = (supabase: HunchSupabaseClient): AuthService => {
  const signedInUser = async (): Promise<User | null> => (await supabase.auth.getUser()).data.user;

  return {
    getSession: async () => {
      const user = await signedInUser();
      return user ? hunchSessionFor(supabase, user) : null;
    },
    sendEmailCode: async (email) => {
      const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
      if (error) throw new AuthError(failureFrom(error), { cause: error });
    },
    verifyEmailCode: async (email, code) => {
      const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' });
      if (error) throw new AuthError(failureFrom(error), { cause: error });
      if (!data.user) throw new AuthError('unknown');
      return hunchSessionFor(supabase, data.user);
    },
    signInWithGoogle: async (next) => {
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
      const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
      if (error) throw new AuthError(failureFrom(error), { cause: error });
      return 'redirecting';
    },
    setUsername: async (username) => {
      const { error } = await supabase.rpc('set_username', { p_username: username });
      if (error) throw new AuthError(usernameFailureFrom(error), { cause: error });
      const user = await signedInUser();
      if (!user) throw new AuthError('unknown');
      return hunchSessionFor(supabase, user);
    },
    signOut: async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw new AuthError(failureFrom(error), { cause: error });
    },
    hasSeenTour: async () => (await signedInUser())?.user_metadata[TOUR_SEEN_FIELD] === true,
    markTourSeen: async () => {
      const { error } = await supabase.auth.updateUser({ data: { [TOUR_SEEN_FIELD]: true } });
      if (error) throw new AuthError(failureFrom(error), { cause: error });
    },
  };
};
