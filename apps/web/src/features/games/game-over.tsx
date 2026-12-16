'use client';

import { GAME_REWARD_COINS, GAME_RULES, type GameId } from '@hunch/scoring';
import { MessageCircle, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { whatsAppShareUrl } from '@/features/groups/invite';
import { resultLink } from '@/features/share/share-links';
import { Confetti } from './effects';
import { useGameStore } from './game-store';

type GameOverProps = {
  readonly headline: string;
  readonly game: string;
  /** Which game, to show your best and what the coins need. */
  readonly gameId?: GameId;
  /** The score this go, to compare with the coin target. */
  readonly score?: number;
  /** Left out for a daily game, which can only be played once a day. */
  readonly onReplay?: () => void;
  /** A line under the headline, such as when the next one arrives. */
  readonly note?: string;
};

/** The score, another go, and a dare to send the group. */
export const GameOver = ({ headline, game, gameId, score, onReplay, note }: GameOverProps) => {
  const best = useGameStore((state) => (gameId ? state.best[gameId] : undefined));
  const target = gameId ? GAME_RULES[gameId].coinTarget : null;
  const share = () => {
    const link = resultLink(window.location.origin, { headline, sub: `Hunch ${game}`, badge: 'Mini game' });
    window.open(whatsAppShareUrl(`${headline} on Hunch ${game}. Beat that: ${link}`), '_blank', 'noopener');
  };
  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative mt-4 overflow-hidden rounded-xl bg-pitch p-4 text-chalk"
    >
      <Confetti />
      <p className="flex items-center gap-2 font-display text-heading font-bold">
        <Trophy aria-hidden="true" className="size-7 shrink-0 text-referee" />
        {headline}
      </p>
      {note ? <p className="mt-1 text-small text-chalk/80">{note}</p> : null}
      {gameId && target !== null ? (
        <p className="mt-1 text-small text-chalk/80">
          {score !== undefined && score >= target
            ? `Target of ${target} reached: ${GAME_REWARD_COINS} coins once a day.`
            : `Score ${target} to earn ${GAME_REWARD_COINS} coins once a day.`}
          {best !== undefined ? ` Your best: ${best}.` : ''}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button size="sm" className="bg-referee text-referee-ink hover:bg-referee/90" onClick={share}>
          <MessageCircle aria-hidden="true" />
          Challenge the group
        </Button>
        {onReplay ? (
          <Button size="sm" className="bg-white/10 text-chalk hover:bg-white/20" onClick={onReplay}>
            Play again
          </Button>
        ) : null}
        <Link href="/missions" className="ml-auto text-small font-semibold underline underline-offset-2">
          Missions
        </Link>
      </div>
    </motion.div>
  );
};
