import type { GameId } from '@hunch/scoring';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { PageHeader } from '@/components/page-header';
import { GAMES } from './catalogue';
import { GameBoardPanel } from './game-board';
import { GameIcon } from './game-icon';

const MoreGames = ({ current }: { readonly current: GameId }) => (
  <nav aria-labelledby="more-games" className="mt-8">
    <h2 id="more-games" className="mb-3 font-display text-heading font-bold">
      More games
    </h2>
    <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
      {GAMES.filter((game) => game.id !== current).map((game) => (
        <li key={game.href}>
          <Link href={game.href} className="flex items-center gap-3 px-4 py-2.5 hover:bg-soft">
            <GameIcon game={game.id} className="size-9" />
            <span className="min-w-0 flex-1 font-semibold">{game.title}</span>
            <ChevronRight aria-hidden="true" className="size-4 text-mute" />
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);

/**
 * A game with its rules and leaderboard. On a phone they stack: rules, game, scores. On a laptop
 * the game takes the width and the rest sits beside it.
 */
export const GameLayout = ({
  game,
  title,
  note,
  intro,
  children,
}: {
  readonly game: GameId;
  readonly title: string;
  readonly note: string;
  readonly intro?: ReactNode;
  readonly children: ReactNode;
}) => (
  <section className="mx-auto max-w-[640px] px-4 pt-8 pb-24 sm:px-6 lg:max-w-[1320px]">
    <Link
      href="/missions#games"
      className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface py-2 pr-4 pl-3 text-small font-semibold hover:border-pick"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      All games
    </Link>
    <div className="flex items-start gap-3">
      <GameIcon game={game} className="size-14 sm:size-16" />
      <div className="min-w-0 flex-1">
        <PageHeader title={title}>{note}</PageHeader>
      </div>
    </div>
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-8">
      <div className="lg:col-start-2 lg:row-start-1">{intro}</div>
      <div className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">{children}</div>
      <aside className="lg:col-start-2 lg:row-start-2">
        <GameBoardPanel game={game} />
        <MoreGames current={game} />
      </aside>
    </div>
  </section>
);
