/** What a share card says. Kept short: it's drawn into a preview image and a WhatsApp message. */
export type ShareCard = {
  readonly headline: string;
  readonly sub: string;
  readonly badge: string;
};

export const SHARE_LIMITS = { headline: 48, sub: 64, badge: 28 } as const;

/** Trims to a limit with an ellipsis. Anyone can build a link, so every field is cut before use. */
export const clip = (text: string, max: number): string => {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
};

export const cleanCard = (card: ShareCard): ShareCard => ({
  headline: clip(card.headline, SHARE_LIMITS.headline),
  sub: clip(card.sub, SHARE_LIMITS.sub),
  badge: clip(card.badge, SHARE_LIMITS.badge),
});

const cardParams = (card: ShareCard): URLSearchParams => {
  const clean = cleanCard(card);
  return new URLSearchParams({ h: clean.headline, s: clean.sub, b: clean.badge });
};

export const cardFromParams = (
  params: Readonly<Record<string, string | string[] | undefined>>,
): ShareCard => {
  const first = (value: string | string[] | undefined): string =>
    Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
  return cleanCard({
    headline: first(params.h) || 'Call every match with your group',
    sub: first(params.s),
    badge: first(params.b),
  });
};

/** The preview image for a card. */
export const cardImagePath = (card: ShareCard): string => `/api/og?${cardParams(card)}`;

/** A page people can open without an account: the card, and a way in. */
export const resultLink = (origin: string, card: ShareCard): string => `${origin}/share?${cardParams(card)}`;

/** The link for a group invite. It opens a public page with a preview, then sends people into the group. */
export const inviteLink = (origin: string, inviteCode: string, groupName: string): string =>
  `${origin}/invite/${encodeURIComponent(inviteCode)}?${new URLSearchParams({ g: clip(groupName, 32) })}`;

export const inviteCard = (groupName: string): ShareCard => ({
  headline: `Join ${clip(groupName, 32)} on Hunch`,
  sub: 'Call every match with your group. No odds, no stakes.',
  badge: 'You’re invited',
});

export const resultCard = (input: {
  readonly right: number;
  readonly counted: number;
  readonly match: string;
  readonly points: number;
}): ShareCard => ({
  headline: `I called ${input.right} of ${input.counted}`,
  sub: input.match,
  badge: `${input.points > 0 ? '+' : ''}${input.points} points`,
});

export const resultMessage = (card: ShareCard, link: string): string =>
  `${card.headline} on ${card.sub}. Think you can beat me? ${link}`;

/** The public page for a match: its preview names the two teams, then it sends people into the app. */
export const matchLink = (origin: string, fixtureId: string): string =>
  `${origin}/fixture/${encodeURIComponent(fixtureId)}`;

export const matchMessage = (home: string, away: string, link: string): string =>
  `${home} v ${away}. Call it with me on Hunch: ${link}`;

/** The public landing page for an app page. */
export const pageLink = (origin: string, slug: string): string => `${origin}/go/${encodeURIComponent(slug)}`;

/** The public landing page for a player. */
export const playerLink = (origin: string, username: string): string =>
  `${origin}/player/${encodeURIComponent(username)}`;
