export type ChatMessageBody =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'sticker'; readonly sticker: string }
  | { readonly kind: 'gift'; readonly gift: string; readonly recipient: string }
  | { readonly kind: 'slip'; readonly lines: readonly string[] };

export type ChatMessage = {
  readonly id: string;
  readonly groupId: string;
  /** "You" for the signed-in player. */
  readonly author: string;
  readonly sentAt: string;
  readonly body: ChatMessageBody;
};

/** A player's season-long picks in one league. */
export type SeasonPicks = {
  readonly winner: string | null;
  readonly goldenBootClub: string | null;
  readonly topFour: readonly string[];
  readonly relegated: readonly string[];
};

export type SeasonLeague = {
  readonly league: string;
  readonly clubs: readonly string[];
  readonly relegationPlaces: number;
  /** Picks can be changed until this moment. */
  readonly closesAt: string;
};
