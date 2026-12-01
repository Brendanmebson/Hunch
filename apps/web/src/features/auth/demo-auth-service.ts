import { isCompleteCode } from './phone';
import { AuthError, DEMO_SESSION_COOKIE, type AuthService, type HunchSession } from './auth-service';

const SESSION_KEY = 'hunch-demo-session';
const THIRTY_DAYS_IN_SECONDS = 60 * 60 * 24 * 30;

const isSession = (value: unknown): value is HunchSession =>
  typeof value === 'object' &&
  value !== null &&
  'userId' in value &&
  typeof value.userId === 'string' &&
  'displayName' in value &&
  typeof value.displayName === 'string';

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

/**
 * Demo sign-in for seed mode: no texts are sent, any 6-digit code works, and
 * Google signs straight in. The player is always "You", as in the prototype.
 */
export const createDemoAuthService = (): AuthService => ({
  getSession: async () => readSession(),
  sendPhoneCode: async () => undefined,
  verifyPhoneCode: async (phone, code) => {
    if (!isCompleteCode(code)) throw new AuthError('invalid_code');
    return startSession({ userId: 'demo-you', displayName: 'You', method: 'phone', phone });
  },
  signInWithGoogle: async () =>
    startSession({ userId: 'demo-you', displayName: 'You', method: 'google', phone: null }),
  signOut: async () => {
    window.localStorage.removeItem(SESSION_KEY);
    document.cookie = `${DEMO_SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
  },
});
