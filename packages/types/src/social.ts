export type ChatMessageBody =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'sticker'; readonly sticker: string }
  | { readonly kind: 'gift'; readonly gift: string; readonly recipient: string }
  | { readonly kind: 'slip'; readonly lines: readonly string[] }
  /** Its author took it back: the place in the chat stays, the words don't. */
  | { readonly kind: 'deleted' };

export type ChatMessage = {
  readonly id: string;
  readonly groupId: string;
  /** "You" for the signed-in player. */
  readonly author: string;
  readonly sentAt: string;
  readonly body: ChatMessageBody;
  /** The id of the message this one answers. */
  readonly replyTo?: string;
  readonly editedAt?: string;
  /** One reaction per player: player name to emoji. */
  readonly reactions?: Readonly<Record<string, string>>;
};

/** A footballer who can be picked for a season award. */
export type SeasonPlayer = {
  readonly name: string;
  readonly club: string;
  /** How the squad list spells them, when it differs from the name people use. */
  readonly squadName?: string;
};

/** A player's season-long picks in one league. The award picks are footballers' names. */
export type SeasonPicks = {
  readonly winner: string | null;
  readonly goldenBoot: string | null;
  readonly topAssist: string | null;
  readonly goldenGlove: string | null;
  readonly topFour: readonly string[];
  readonly relegated: readonly string[];
};

/** What a whole group predicted in one league. Only known once predictions close. */
export type GroupSeasonCall = {
  readonly league: string;
  /** How many members made any prediction here. */
  readonly players: number;
  readonly winner: string | null;
  /** The share of those who named a winner that named this one, in percent. */
  readonly winnerShare: number;
  readonly goldenBoot: string | null;
  readonly topAssist: string | null;
  readonly goldenGlove: string | null;
  readonly topFour: readonly string[];
};

/** The footballers most likely to take each of a league's awards, likeliest first. */
export type LeagueContenders = {
  readonly goldenBoot: readonly SeasonPlayer[];
  readonly topAssist: readonly SeasonPlayer[];
  readonly goldenGlove: readonly SeasonPlayer[];
};

export type SeasonLeague = {
  readonly league: string;
  readonly clubs: readonly string[];
  readonly relegationPlaces: number;
  /** Picks can be changed until this moment. */
  readonly closesAt: string;
  readonly contenders: LeagueContenders;
};

/** Which player a group backed for the Ballon d'Or. Only known once predictions close. */
export type GroupBallonDorCall = {
  readonly players: number;
  readonly player: string;
  /** In percent. */
  readonly share: number;
};
