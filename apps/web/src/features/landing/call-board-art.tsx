import { Crest } from '@/components/crest';
import { cn } from '@/lib/cn';

type MiniFixture = {
  readonly league: string;
  readonly clock: string;
  readonly home: { readonly name: string; readonly colour: string; readonly goals: number };
  readonly away: { readonly name: string; readonly colour: string; readonly goals: number };
  readonly call: string;
};

const LIVE_FIXTURES: readonly MiniFixture[] = [
  {
    league: 'Premier League',
    clock: "52'",
    home: { name: 'Arsenal', colour: '#ef0107', goals: 1 },
    away: { name: 'Newcastle', colour: '#241f20', goals: 0 },
    call: 'Arsenal · 78%',
  },
  {
    league: 'La Liga',
    clock: "31'",
    home: { name: 'Barcelona', colour: '#a50044', goals: 0 },
    away: { name: 'Sevilla', colour: '#d8001e', goals: 0 },
    call: 'Barcelona · 68%',
  },
];

/** Advantage 1: two live fixtures with the group's call under each, after the landing's live board. */
export const CallBoardArt = () => (
  <div
    aria-hidden="true"
    className="@container flex h-full flex-col justify-center rounded-lg bg-contrast p-2 text-contrast-ink"
  >
    <p className="mb-2 flex items-center gap-1.5 px-1 font-hero text-small font-extrabold italic">
      LIVE <span className="size-1.5 rounded-full bg-danger" />
    </p>
    {/* One fixture when the card is narrow (phones, 3-up tablets), two when there's room. */}
    <div className="grid grid-cols-1 gap-1.5 @min-[18rem]:grid-cols-2">
      {LIVE_FIXTURES.map((fixture, index) => (
        <div
          key={fixture.league}
          className={cn(
            'min-w-0 rounded-lg bg-surface p-2 text-ink',
            index > 0 && 'hidden @min-[18rem]:block',
          )}
        >
          <div className="mb-2 flex items-center justify-between gap-1 text-micro text-mute">
            <span className="truncate">{fixture.league}</span>
            <span className="rounded-sm bg-soft px-1.5 font-semibold text-ink tabular-nums">
              {fixture.clock}
            </span>
          </div>
          {[fixture.home, fixture.away].map((team) => (
            <div key={team.name} className="flex items-center gap-2 py-1">
              <Crest teamName={team.name} colour={team.colour} className="size-6 text-[0.6rem]" />
              <span className="min-w-0 flex-1 truncate text-micro font-semibold">{team.name}</span>
              <span className="font-hero text-small font-extrabold italic tabular-nums">{team.goals}</span>
            </div>
          ))}
          <p className="mt-1.5 truncate border-t border-line pt-1.5 text-micro font-medium text-pick">
            {fixture.call}
          </p>
        </div>
      ))}
    </div>
  </div>
);
