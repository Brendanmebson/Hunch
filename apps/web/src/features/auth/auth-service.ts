export type SignInMethod = 'email' | 'google';

export type HunchSession = {
  readonly userId: string;
  readonly displayName: string;
  readonly method: SignInMethod;
  readonly email: string | null;
  /** Null until the player picks one, straight after their first sign-in. */
  readonly username: string | null;
};

export type AuthFailure =
  | 'invalid_code'
  | 'expired_code'
  | 'rate_limited'
  | 'username_taken'
  | 'invalid_username'
  | 'network'
  | 'unknown';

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
  /** Emails a one-time code. New addresses get an account. */
  readonly sendEmailCode: (email: string) => Promise<void>;
  readonly verifyEmailCode: (email: string, code: string) => Promise<HunchSession>;
  /** Starts Google sign-in. With Supabase the browser leaves the page and comes back to `next`. */
  readonly signInWithGoogle: (next: string) => Promise<HunchSession | 'redirecting'>;
  /** Saves the signed-in player's username. Throws username_taken or invalid_username. */
  readonly setUsername: (username: string) => Promise<HunchSession>;
  readonly signOut: () => Promise<void>;
  /** Whether this account has finished or skipped the first-visit tour, on any device. */
  readonly hasSeenTour: () => Promise<boolean>;
  readonly markTourSeen: () => Promise<void>;
};

/** Cookie the proxy checks in demo mode. It only says "signed in to the demo", never who. */
export const DEMO_SESSION_COOKIE = 'hunch_demo_session';
