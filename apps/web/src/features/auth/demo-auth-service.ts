import { isSeedUsername } from '@hunch/supabase';
import { isCompleteCode, parseUsername } from './credentials';
import { AuthError, DEMO_SESSION_COOKIE, type AuthService, type HunchSession } from './auth-service';

const SESSION_KEY = 'hunch-demo-session';
/** Kept after signing out, so signing in again is like a returning player. */
const USERNAME_KEY = 'hunch-demo-username';
const TOUR_SEEN_KEY = 'hunch-demo-tour-seen';
const THIRTY_DAYS_IN_SECONDS = 60 * 60 * 24 * 30;

const isSession = (value: unknown): value is HunchSession =>
  typeof value === 'object' &&
  value !== null &&
  'userId' in value &&
  typeof value.userId === 'string' &&
  'displayName' in value &&
  typeof value.displayName === 'string' &&
  'username' in value &&
  (value.username === null || typeof value.username === 'string');

const readSession = (): HunchSession | null => {
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isSession(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const startSession = (session: HunchSession): HunchSession => {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  document.cookie = `${DEMO_SESSION_COOKIE}=1; Path=/; Max-Age=${THIRTY_DAYS_IN_SECONDS}; SameSite=Lax`;
  return session;
};

const demoSession = (method: HunchSession['method'], email: string | null): HunchSession => {
  const username = window.localStorage.getItem(USERNAME_KEY);
  return { userId: 'demo-you', displayName: username ?? 'You', method, email, username };
};

/**
 * Demo sign-in for seed mode: no emails are sent, any 6-digit code works, and
 * Google signs straight in. Usernames are kept in this browser only.
 */
export const createDemoAuthService = (): AuthService => ({
  getSession: async () => readSession(),
  sendEmailCode: async () => undefined,
  verifyEmailCode: async (email, code) => {
    if (!isCompleteCode(code)) throw new AuthError('invalid_code');
    return startSession(demoSession('email', email));
  },
  signInWithGoogle: async () => startSession(demoSession('google', null)),
  setUsername: async (input) => {
    const session = readSession();
    const parsed = parseUsername(input);
    if (!session) throw new AuthError('unknown');
    if (parsed.kind === 'invalid') throw new AuthError('invalid_username');
    if (isSeedUsername(parsed.value)) throw new AuthError('username_taken');
    window.localStorage.setItem(USERNAME_KEY, parsed.value);
    return startSession({ ...session, username: parsed.value, displayName: parsed.value });
  },
  signOut: async () => {
    window.localStorage.removeItem(SESSION_KEY);
    document.cookie = `${DEMO_SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
  },
  hasSeenTour: async () => window.localStorage.getItem(TOUR_SEEN_KEY) === '1',
  markTourSeen: async () => window.localStorage.setItem(TOUR_SEEN_KEY, '1'),
});
