import type { AuthFailure } from './auth-service';

/** What to tell people when sign-in fails, and what to do next. */
export const AUTH_FAILURE_MESSAGES: Record<AuthFailure, string> = {
  invalid_code: 'That code isn’t right. Check the email and try again.',
  expired_code: 'That code has expired. Send a new one.',
  rate_limited: 'Too many tries. Wait a minute, then send a new code.',
  username_taken: 'Someone already has that username. Try another.',
  invalid_username: 'Use 3 to 20 letters, numbers or underscores.',
  network: 'Can’t reach Hunch. Check your connection and try again.',
  unknown: 'Something went wrong on our side. Try again in a moment.',
};

export const GOOGLE_FAILED_MESSAGE = 'Google sign-in didn’t finish. Try again, or use your email.';
