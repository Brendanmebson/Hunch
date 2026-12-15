import {
  COIN_REQUESTS_PER_DAY,
  DAILY_COIN_SEND_LIMIT,
  MAX_COIN_REQUEST,
  MIN_COIN_SEND,
} from '@hunch/scoring';
import { InsufficientCoinsError, SocialError, type SocialProblem } from '@hunch/supabase';

const COPY: Readonly<Record<SocialProblem, string>> = {
  unavailable: 'This isn’t switched on yet.',
  unknown_player: 'We couldn’t find that player.',
  blocked: 'You’ve blocked this player. Unblock them first.',
  link: 'Links aren’t allowed on Hunch.',
  too_fast: 'Slow down a little, then send again.',
  repeat: 'You’ve just sent that.',
  bad_message: 'That message can’t be sent.',
  waiting_for_reply: 'Your request is in. Wait for them to answer.',
  accept_first: 'Accept their request first.',
  friends_only: 'That’s for friends: you both need to follow each other.',
  follow_limit: 'That’s a lot of follows for one day. Carry on tomorrow.',
  bad_amount: `Use a whole number from ${MIN_COIN_SEND}. Requests go up to ${MAX_COIN_REQUEST}.`,
  daily_limit: `Daily limit reached: ${DAILY_COIN_SEND_LIMIT} coins sent, or ${COIN_REQUESTS_PER_DAY} requests.`,
  already_asked: 'That’s already waiting for an answer.',
  already_given: 'You’ve already given them that one.',
  already_member: 'They’re already in that group.',
  no_longer_open: 'That’s no longer open.',
};

export const socialErrorMessage = (error: unknown): string => {
  if (error instanceof SocialError) return COPY[error.problem];
  if (error instanceof InsufficientCoinsError) return 'Not enough coins.';
  return 'That didn’t go through. Try again.';
};
