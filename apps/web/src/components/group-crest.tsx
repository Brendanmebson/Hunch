'use client';

import type { GroupCrest, CrestShape } from '@hunch/scoring';
import { cn } from '@/lib/cn';
import { useGroupCrestQuery } from '@/lib/data/queries';

const OUTLINES: Readonly<Record<Exclude<CrestShape, 'circle'>, string>> = {
  shield: 'M20 2 36 7v14c0 9-7 14-16 17C11 35 4 30 4 21V7Z',
  hexagon: 'M20 2 36 11v18L20 38 4 29V11Z',
};

export const CrestArt = ({
  crest,
  className,
}: {
  readonly crest: GroupCrest;
  readonly className?: string | undefined;
}) => (
  <svg
    viewBox="0 0 40 40"
    role="img"
    aria-label={`Crest ${crest.letters}`}
    className={cn('size-10 shrink-0', className)}
  >
    {crest.shape === 'circle' ? (
      <circle cx="20" cy="20" r="18" fill={crest.colour} />
    ) : (
      <path d={OUTLINES[crest.shape]} fill={crest.colour} />
    )}
    <text
      x="20"
      y="21"
      textAnchor="middle"
      dominantBaseline="middle"
      fill="#ffffff"
      fontSize={crest.letters.length > 2 ? 11 : 14}
      fontWeight="800"
    >
      {crest.letters}
    </text>
  </svg>
);

/** The group's own crest, if it has one. Renders nothing otherwise. */
export const GroupCrestBadge = ({
  groupId,
  className,
}: {
  readonly groupId: string;
  readonly className?: string;
}) => {
  const { data } = useGroupCrestQuery(groupId);
  return data?.crest ? <CrestArt crest={data.crest} className={className} /> : null;
};
