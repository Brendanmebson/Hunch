/** A player as search results and lists show them. */
export type PlayerRow = {
  readonly username: string;
  /** The name they go by in groups and tables, which their picture is made from. */
  readonly name: string;
  readonly division: string;
  /** Their place in that division this week. */
  readonly rank: number;
  readonly isFollowing: boolean;
  readonly followsYou: boolean;
};

export type FanBase = {
  /** People you and this player both follow each other: each follows the other. */
  readonly friends: readonly PlayerRow[];
  readonly followers: readonly PlayerRow[];
  readonly following: readonly PlayerRow[];
};

/** A player's picks on the latest match to kick off. Nothing earlier, so nobody can copy. */
export type LastPrediction = {
  readonly match: string;
  readonly lines: readonly string[];
};

export type PlayerPage = PlayerRow & {
  readonly favouriteClub: string | null;
  readonly points: number;
  readonly fans: FanBase;
  readonly lastPrediction: LastPrediction | null;
  readonly isBlocked: boolean;
  /** ISO time a gifted spell of Pro runs out, while it's running. */
  readonly proUntil: string | null;
  /** What you've given them, newest first. */
  readonly yourPresents: readonly string[];
};

export type InviteStatus = 'pending' | 'accepted' | 'declined';
export type CoinRequestStatus = 'pending' | 'paid' | 'declined';

export type DirectBody =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'sticker'; readonly sticker: string }
  | { readonly kind: 'coins'; readonly amount: number }
  | { readonly kind: 'coin_request'; readonly amount: number; readonly status: CoinRequestStatus }
  | { readonly kind: 'present'; readonly present: string }
  | {
      readonly kind: 'group_invite';
      readonly groupId: string;
      readonly groupName: string;
      readonly inviteCode: string;
      readonly status: InviteStatus;
    }
  | {
      readonly kind: 'head_to_head';
      /** Monday of the week being played for, YYYY-MM-DD. */
      readonly weekStart: string;
      readonly status: InviteStatus;
      /** Both totals once that week is under way. */
      readonly score: { readonly yours: number; readonly theirs: number } | null;
    };

export type DirectMessage = {
  readonly id: string;
  readonly fromYou: boolean;
  readonly sentAt: string;
  readonly body: DirectBody;
};

/**
 * Where a conversation stands. Friends talk freely. Anyone else gets one message through,
 * as a request, until it's answered.
 */
export type ChatStanding =
  'friends' | 'open' | 'can_request' | 'request_sent' | 'request_received' | 'blocked';

export type DirectThread = {
  readonly player: PlayerRow;
  readonly standing: ChatStanding;
  readonly messages: readonly DirectMessage[];
};
