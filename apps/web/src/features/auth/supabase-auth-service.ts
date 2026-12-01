import type { AuthError as SupabaseAuthError, SupabaseClient, User } from '@supabase/supabase-js';
import { AuthError, type AuthFailure, type AuthService, type HunchSession } from './auth-service';

const failureFrom = (error: SupabaseAuthError): AuthFailure => {
  if (error.status === 429) return 'rate_limited';
  if (error.code === 'otp_expired') return 'expired_code';
  if (error.code === 'invalid_credentials' || error.status === 400 || error.status === 403)
    return 'invalid_code';
  if (error.name === 'AuthRetryableFetchError') return 'network';
  return 'unknown';
};

const sessionFromUser = (user: User): HunchSession => {
  const metadataName = user.user_metadata.full_name;
  return {
    userId: user.id,
    displayName: typeof metadataName === 'string' && metadataName ? metadataName : 'You',
    method: user.app_metadata.provider === 'google' ? 'google' : 'phone',
    phone: user.phone ? `+${user.phone.replace(/^\+/, '')}` : null,
  };
};

/** Phone OTP and Google through Supabase Auth. */
export const createSupabaseAuthService = (supabase: SupabaseClient): AuthService => ({
  getSession: async () => {
    const { data } = await supabase.auth.getUser();
    return data.user ? sessionFromUser(data.user) : null;
  },
  sendPhoneCode: async (phone) => {
    const { error } = await supabase.auth.signInWithOtp({ phone });
    if (error) throw new AuthError(failureFrom(error), { cause: error });
  },
  verifyPhoneCode: async (phone, code) => {
    const { data, error } = await supabase.auth.verifyOtp({ phone, token: code, type: 'sms' });
    if (error) throw new AuthError(failureFrom(error), { cause: error });
    if (!data.user) throw new AuthError('unknown');
    return sessionFromUser(data.user);
  },
  signInWithGoogle: async (next) => {
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
    if (error) throw new AuthError(failureFrom(error), { cause: error });
    return 'redirecting';
  },
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw new AuthError(failureFrom(error), { cause: error });
  },
});
