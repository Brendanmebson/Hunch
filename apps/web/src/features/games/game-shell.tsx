import { GAME_REWARD_COINS, GAME_RULES, type GameId } from '@hunch/scoring';
import type { ReactNode } from 'react';
import { PageHeader } from '@/components/page-header';
import { GameBoardPanel } from './game-board';
import { HowToPlay } from './how-to-play';

/** The layout every mini game shares: title, instructions, the game, then the leaderboard. */
export const GameShell = ({
  game,
  title,
  note,
  steps,
  children,
}: {
  readonly game: GameId;
  readonly title: string;
  readonly note: string;
  readonly steps: readonly string[];
  readonly children: ReactNode;
}) => (
  <section className="mx-auto max-w-[640px] px-4 pt-8 pb-24 sm:px-6">
    <PageHeader title={title}>{note}</PageHeader>
    <HowToPlay
      steps={[
        ...steps,
        `Score ${GAME_RULES[game].coinTarget} or more for ${GAME_REWARD_COINS} coins, once a day.`,
      ]}
    />
    {children}
    <GameBoardPanel game={game} />
  </section>
);
