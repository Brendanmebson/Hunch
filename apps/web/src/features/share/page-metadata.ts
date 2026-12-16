import type { Metadata } from 'next';
import { cardImagePath, clip, SHARE_LIMITS } from './share-links';

type PageShare = {
  readonly title: string;
  readonly description: string;
  /** The small pill on the preview image. Optional. */
  readonly badge?: string;
  /** Which scene the preview draws. See og-scenes. */
  readonly kind?: string;
  readonly colours?: readonly [string, string];
  /** A cartoon avatar's file name, for player cards. */
  readonly picture?: string;
  readonly index?: boolean;
};

/** Page metadata with its own preview image, so every link shows a card made for that page when shared. */
export const pageMetadata = ({ title, description, badge = '', kind, colours, picture, index = true }: PageShare): Metadata => {
  const image = cardImagePath({
    headline: clip(title, SHARE_LIMITS.headline),
    sub: clip(description, SHARE_LIMITS.sub),
    badge,
    ...(kind ? { kind } : {}),
    ...(colours ? { colours } : {}),
    ...(picture ? { picture } : {}),
  });
  return {
    title,
    description,
    ...(index ? {} : { robots: { index: false } }),
    openGraph: { title, description, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
};
