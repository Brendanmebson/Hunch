import type { DirectThread, FanBase, PlayerPage, PlayerRow } from '@hunch/types';

export type SocialProblem =
  | 'unavailable'
  | 'unknown_player'
  | 'blocked'
  | 'link'
  | 'too_fast'
  | 'repeat'
  | 'bad_message'
  | 'waiting_for_reply'
  | 'accept_first'
  | 'friends_only'
  | 'follow_limit'
  | 'bad_amount'
  | 'daily_limit'
  | 'already_asked'
  | 'already_given'
  | 'already_member'
  | 'no_longer_open';

/** Why something between two players was refused. */
export class SocialError extends Error {
  override readonly name = 'SocialError';
  constructor(readonly problem: SocialProblem) {
    super(problem);
  }
}

/** Profiles, following and direct messages. Players are addressed by username. */
export type PeopleSource = {
  /** False where the server can't do this yet, so screens can say so. */
  readonly isAvailable: boolean;
  /** Usernames containing the words typed, best matches first. Needs two characters. */
  readonly search: (query: string) => Promise<readonly PlayerRow[]>;
  readonly getPlayer: (username: string) => Promise<PlayerPage | null>;
  /** Your own followers, following and friends. */
  readonly getMyFans: () => Promise<FanBase>;
  readonly setFollowing: (username: string, following: boolean) => Promise<void>;
  /** Blocking ends the follow both ways and hides their messages from you. */
  readonly setBlocked: (username: string, blocked: boolean) => Promise<void>;
  readonly report: (username: string, reason: string) => Promise<void>;
  /** Conversations with at least one message, newest first. */
  readonly listThreads: () => Promise<readonly DirectThread[]>;
  readonly getThread: (username: string) => Promise<DirectThread | null>;
  readonly send: (
    username: string,
    body:
      | { readonly kind: 'text'; readonly text: string }
      | { readonly kind: 'sticker'; readonly sticker: string },
  ) => Promise<void>;
  /** Accepts or throws away a message request. */
  readonly answerRequest: (username: string, accept: boolean) => Promise<void>;
  readonly sendCoins: (username: string, amount: number) => Promise<void>;
  readonly requestCoins: (username: string, amount: number) => Promise<void>;
  /** Buys someone a gift, clothes, a sticker pack or a short spell of Pro. */
  readonly sendPresent: (username: string, presentId: string) => Promise<void>;
  readonly inviteToGroup: (username: string, groupId: string) => Promise<void>;
  /** Asks a friend to a head-to-head on next week's points. */
  readonly challenge: (username: string) => Promise<void>;
  /** Answers their coin request, group invite or head-to-head challenge. */
  readonly answer: (username: string, messageId: string, accept: boolean) => Promise<void>;
  /** Calls back whenever a conversation or a follow changes. Returns an unsubscribe function. */
  readonly subscribe: (onChange: () => void) => () => void;
};
