'use client';

import { useStickerCaption } from './sticker-caption';

const INK = '#1a1412';

/** Words stacked in the middle of a shape, sized to the longest one. */
export const Words = ({
  text: drawn,
  y = 24,
  fill = '#fff',
}: {
  readonly text: string;
  readonly y?: number;
  readonly fill?: string;
}) => {
  const lines = useStickerCaption(drawn.toUpperCase()).split(' ');
  const size = Math.min(11, 48 / Math.max(...lines.map((line) => line.length)), 27 / lines.length);
  return (
    <text
      textAnchor="middle"
      fontSize={size}
      fontWeight="900"
      fill={fill}
      stroke={INK}
      strokeWidth="1.6"
      paintOrder="stroke"
    >
      {lines.map((line, index) => (
        <tspan key={`${line}-${index}`} x="24" y={y + (index - (lines.length - 1) / 2) * size + size * 0.35}>
          {line}
        </tspan>
      ))}
    </text>
  );
};
