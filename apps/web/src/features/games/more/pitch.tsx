import { cn } from '@/lib/cn';
import { ClubCrest } from './club-crest';
import { PASS_AT, RELEASE_AT, type OffsideScene, type Side, type Spot } from './offside-logic';
import { CLUBS } from './players';

const WIDTH = 100;
const HEIGHT = 62;
const lerp = (from: number, to: number, amount: number): number => from + (to - from) * amount;

/** The goal is at one end, so depth runs from there. */
const xOf = (depth: number, side: Side): number => (side === 'right' ? WIDTH - 4 - depth * 2 : 4 + depth * 2);
const yOf = (width: number): number => 4 + width;

type Point = { readonly x: number; readonly y: number };

/** Where a player is `time` of the way through the play. They are exactly on their spot at the pass. */
const placeAt = (spot: Spot, run: number, time: number, side: Side): Point => ({
  x: xOf(Math.min(50, Math.max(0, spot.depth + run * (PASS_AT - time))), side),
  y: yOf(spot.width),
});

/** The ball sits at the carrier's feet, then is played to the attacker and arrives as the play ends. */
const ballAt = (scene: OffsideScene, time: number): Point => {
  const { carrier, target, runs, direction } = scene;
  const foot = direction === 'right' ? 3.4 : -3.4;
  const from = placeAt(carrier, runs.carrier, Math.min(time, RELEASE_AT), direction);
  if (time < RELEASE_AT) return { x: from.x + foot, y: from.y };
  const receiver = placeAt(target, runs.target, time, direction);
  const amount = (time - RELEASE_AT) / (PASS_AT - RELEASE_AT);
  return { x: lerp(from.x + foot, receiver.x, amount), y: lerp(from.y, receiver.y, amount) };
};

/** The ball after the pass: on to goal, or off the keeper for a corner, then out wide for a goal kick. */
const shotAt = (scene: OffsideScene, follow: number): Point => {
  const { direction, runs, target, defenders, outcome, aim } = scene;
  const behind = direction === 'right' ? 1 : -1;
  const start = placeAt(target, runs.target, PASS_AT, direction);
  const end = { x: xOf(0, direction) + behind * (outcome === 'goal' ? 2.5 : 3), y: yOf(aim) };
  if (outcome !== 'corner') return { x: lerp(start.x, end.x, follow), y: lerp(start.y, end.y, follow) };
  // The keeper gets a hand to it, and it goes behind for a corner.
  const keeper = placeAt(defenders[0] ?? target, 0, PASS_AT, direction);
  if (follow < 0.55) return { x: lerp(start.x, keeper.x, follow / 0.55), y: lerp(start.y, keeper.y, follow / 0.55) };
  const amount = (follow - 0.55) / 0.45;
  return { x: lerp(keeper.x, end.x, amount), y: lerp(keeper.y, end.y, amount) };
};

const Dot = ({ at, colours, isRinged }: { readonly at: Point; readonly colours: readonly [string, string]; readonly isRinged?: boolean }) => (
  <circle
    cx={at.x}
    cy={at.y}
    r={2.6}
    fill={colours[0]}
    stroke={isRinged ? '#ffd23f' : colours[1]}
    strokeWidth={isRinged ? 1.5 : 0.8}
  />
);

export type Phase = 'ready' | 'play' | 'review' | 'result';

export const Pitch = ({
  scene,
  time,
  phase,
  follow = 0,
}: {
  readonly scene: OffsideScene;
  readonly time: number;
  readonly phase: Phase;
  /** How far through the finish after the pass: 0 stops on the pass, 1 is where the ball ends up. */
  readonly follow?: number;
}) => {
  const { direction, runs } = scene;
  const attackers = CLUBS[scene.attacking === 'home' ? scene.home : scene.away].colours;
  const defenders = CLUBS[scene.attacking === 'home' ? scene.away : scene.home].colours;
  const goalX = xOf(0, direction);
  const lineX = xOf(scene.line, direction);
  const isFrozen = phase === 'review' || phase === 'result';
  const shown = isFrozen || follow > 0 ? PASS_AT : time;
  const ball = follow > 0 ? shotAt(scene, follow) : ballAt(scene, shown);
  const target = placeAt(scene.target, runs.target, shown, direction);
  const carrier = placeAt(scene.carrier, runs.carrier, shown, direction);
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={`A play heading ${direction}. ${isFrozen ? follow > 0 ? 'The play has run to its end.' : 'The play has stopped on the pass, to the ringed attacker.' : 'The play is running.'}`}
      className="w-full rounded-xl bg-[#1f8a53]"
    >
      <rect x={direction === 'right' ? goalX : goalX - 4} y={22} width={4} height={22} fill="none" stroke="#fff" strokeWidth={0.7} />
      <path d={`M${goalX} 0V${HEIGHT}`} stroke="#fff" strokeWidth={0.5} strokeOpacity={0.7} />
      <rect x={direction === 'right' ? goalX - 18 : goalX} y={14} width={18} height={38} fill="none" stroke="#fff" strokeWidth={0.5} strokeOpacity={0.6} />
      {phase === 'result' ? (
        <g>
          <line x1={lineX} x2={lineX} y1={0} y2={HEIGHT} stroke="#ffd23f" strokeWidth={0.8} strokeDasharray="2 1.5" />
          <text x={lineX + (direction === 'right' ? -1.5 : 1.5)} y={5} fontSize={3.2} fill="#ffd23f" textAnchor={direction === 'right' ? 'end' : 'start'} fontWeight={700}>
            Offside line
          </text>
        </g>
      ) : null}
      {scene.defenders.map((spot, index) => (
        <Dot key={`d${index}`} at={placeAt(spot, runs.defenders[index] ?? 0, shown, direction)} colours={defenders} />
      ))}
      {scene.attackers.map((spot, index) => (
        <Dot key={`a${index}`} at={placeAt(spot, runs.attackers[index] ?? 0, shown, direction)} colours={attackers} />
      ))}
      <Dot at={carrier} colours={attackers} />
      <Dot at={target} colours={attackers} isRinged={isFrozen} />
      <circle cx={ball.x} cy={ball.y} r={1.5} fill="#fff" stroke="#101418" strokeWidth={0.4} />
    </svg>
  );
};

export const clock = (minute: number, elapsedMs: number): string => {
  const total = minute * 60 + Math.floor(elapsedMs / 1000);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

/** The two clubs, the score and a line under it: the clock, or what VAR has decided. */
export const Scoreboard = ({
  scene,
  isGoalShown,
  caption,
  isCaptionLit,
}: {
  readonly scene: OffsideScene;
  /** Whether the goal being checked is counted in the score. */
  readonly isGoalShown: boolean;
  readonly caption: string;
  readonly isCaptionLit?: boolean;
}) => {
  const [homeGoals, awayGoals] = scene.score;
  const home = homeGoals + (isGoalShown && scene.attacking === 'home' ? 1 : 0);
  const away = awayGoals + (isGoalShown && scene.attacking === 'away' ? 1 : 0);
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl bg-[linear-gradient(#16212b,#0b1218)] p-3 text-white">
      {(['home', 'away'] as const).map((side) => {
        const id = side === 'home' ? scene.home : scene.away;
        return (
          <div key={side} className={cn('flex items-center gap-2', side === 'away' && 'order-3 flex-row-reverse')}>
            <ClubCrest club={CLUBS[id].name} className="size-10 text-small" />
            <span className="font-display text-title font-bold">{CLUBS[id].code}</span>
            {scene.attacking === side ? <span aria-label="On the ball" className="size-2 rounded-full bg-referee" /> : null}
          </div>
        );
      })}
      <div className="order-2 text-center">
        <p className="font-display text-[1.75rem] leading-none font-bold tabular-nums">
          {home} – {away}
        </p>
        <p className={cn('mt-1 text-caption font-semibold tabular-nums', isCaptionLit ? 'text-referee' : 'text-white/70')}>
          {caption}
        </p>
      </div>
    </div>
  );
};
