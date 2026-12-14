'use client';

import { useStickerCaption } from './sticker-caption';

/** The words along the bottom of a sticker, so it reads at a glance. Drawn in a 48 x 48 box. */
export const StickerBanner = ({
  caption: drawn,
  fill = '#fff',
  ink = '#1a1412',
}: {
  readonly caption: string;
  readonly fill?: string;
  readonly ink?: string;
}) => {
  const caption = useStickerCaption(drawn);
  return (
    <>
      <rect x="1" y="37" width="46" height="10" rx="3" fill={fill} stroke="#1a1412" strokeWidth="1.4" />
      <text
        x="24"
        y="44.5"
        textAnchor="middle"
        fontSize={Math.min(7.4, 66 / caption.length)}
        fontWeight="900"
        fill={ink}
      >
        {caption}
      </text>
    </>
  );
};
