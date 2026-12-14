import type { PastWinner } from '@hunch/supabase';
import { Crest } from '@/components/crest';
import { PlayerPhoto } from '@/components/player-photo';

/** For the badge of a club with no crest file. */
const BADGE_COLOUR = '#0d5c3a';

const Line = ({ label, children }: { readonly label: string; readonly children: React.ReactNode }) => (
  <p className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg bg-soft px-3 py-2 text-caption">
    <span className="text-mute">{label}</span>
    {children}
  </p>
);

export const PastChampion = ({ label, club }: { readonly label: string; readonly club: string }) => (
  <Line label={label}>
    <span className="inline-flex items-center gap-1.5 font-semibold">
      <Crest teamName={club} colour={BADGE_COLOUR} className="size-6 text-[0.55rem]" />
      {club}
    </span>
  </Line>
);

export const PastWinners = ({
  label,
  winners,
}: {
  readonly label: string;
  readonly winners: readonly PastWinner[];
}) => (
  <Line label={label}>
    {winners.map((winner) => (
      <span key={winner.name} className="inline-flex items-center gap-2 font-semibold">
        <PlayerPhoto
          name={winner.name}
          club={winner.club}
          badge={winner.wonWith ?? winner.club}
          className="size-9"
        />
        {winner.name}
        <span className="sr-only">, {winner.wonWith ?? winner.club}</span>
      </span>
    ))}
  </Line>
);
