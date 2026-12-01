/** A user's picks on one fixture: market key → option key. */
export type PickSet = Readonly<Record<string, string>>;

export type MarketCategory =
  | 'Result'
  | 'Goals'
  | 'Score'
  | 'Handicap'
  | 'Combos'
  | 'Goalscorer'
  | 'Players'
  | 'Corners'
  | 'Cards'
  | 'Specials';

/**
 * Whether a pick was right: true, false, or null when the outcome can't settle
 * it (a missing detail, or a void pick such as draw no bet on a draw).
 */
export type Verdict = boolean | null;
