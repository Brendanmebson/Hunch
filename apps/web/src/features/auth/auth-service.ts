export type SignInMethod = 'phone' | 'google';

export type HunchSession = {
  readonly userId: string;
  readonly displayName: string;
  readonly method: SignInMethod;
  readonly phone: string | null;
};

export type AuthFailure = 'invalid_code' | 'expired_code' | 'rate_limited' | 'network' | 'unknown';

/** A sign-in failure with a reason the screen can explain. */
export class AuthError extends Error {
  override readonly name = 'AuthError';
  constructor(
    readonly failure: AuthFailure,
    options?: ErrorOptions,
  ) {
    super(failure, options);
  }
}

export type AuthService = {
  readonly getSession: () => Promise<HunchSession | null>;
  /** Texts a one-time code to an E.164 number. */
  readonly sendPhoneCode: (phone: string) => Promise<void>;
  readonly verifyPhoneCode: (phone: string, code: string) => Promise<HunchSession>;
  /** Starts Google sign-in. With Supabase the browser leaves the page and comes back to `next`. */
  readonly signInWithGoogle: (next: string) => Promise<HunchSession | 'redirecting'>;
  readonly signOut: () => Promise<void>;
};

/** Cookie the proxy checks in demo mode. It only says "signed in to the demo", never who. */
export const DEMO_SESSION_COOKIE = 'hunch_demo_session';
