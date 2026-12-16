'use client';

import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/cn';
import { GameOver } from '../game-over';
import { GameShell } from '../game-shell';
import { sounds } from '../sound';
import { useFinishGame } from '../use-finish-game';
import { useLater } from '../use-later';
import { buildDeck, crestScore, PAIRS, type Card } from './crest-logic';
import { GameLoading } from './loading';
import { ClubCrest } from './club-crest';
import { CLUBS, type ClubId } from './players';

const MISMATCH_MS = 850;

/** Turn over two cards at a time and find the matching club badges. */
export const CrestMatchGame = () => {
  const [deck, setDeck] = useState<Card[] | null>(null);
  const [open, setOpen] = useState<readonly number[]>([]);
  const [matched, setMatched] = useState<readonly ClubId[]>([]);
  const [moves, setMoves] = useState(0);
  const finish = useFinishGame('crest-match');
  const later = useLater();
  useEffect(() => setDeck(buildDeck(Math.random)), []);
  const isOver = matched.length === PAIRS;

  const flip = (card: Card) => {
    if (!deck || open.length >= 2 || open.includes(card.id) || matched.includes(card.club)) return;
    sounds.tap(open.length);
    const now = [...open, card.id];
    setOpen(now);
    if (now.length < 2) return;
    const [first, second] = now.map((id) => deck.find((item) => item.id === id) as Card);
    const total = moves + 1;
    setMoves(total);
    if (first && second && first.club === second.club) {
      const all = [...matched, first.club];
      setMatched(all);
      setOpen([]);
      sounds.cheer();
      if (all.length === PAIRS) finish(crestScore(total));
    } else later(MISMATCH_MS, () => setOpen([]));
  };

  const replay = () => {
    setDeck(buildDeck(Math.random));
    setOpen([]);
    setMatched([]);
    setMoves(0);
  };

  return (
    <GameShell
      game="crest-match"
      title="Crest match"
      note="Find all eight pairs in as few moves as you can."
      steps={[
        'Tap two cards to turn them over.',
        'A matching pair of badges stays up.',
        'Eight moves is perfect and scores 10. Every extra move costs a point.',
      ]}
    >
      {!deck ? (
        <GameLoading />
      ) : (
        <div className="grid gap-3">
          <p className="flex justify-between text-small font-semibold">
            <span>Moves: <span className="tabular-nums">{moves}</span></span>
            <span>Pairs: <span className="tabular-nums">{matched.length}</span> of {PAIRS}</span>
          </p>
          <ul className="mx-auto grid w-full max-w-md grid-cols-4 gap-2">
            {deck.map((card) => {
              const isUp = open.includes(card.id) || matched.includes(card.club);
              return (
                <li key={card.id}>
                  <button
                    type="button"
                    aria-label={isUp ? CLUBS[card.club].name : 'Face down card'}
                    onClick={() => flip(card)}
                    className={cn(
                      'grid aspect-square w-full place-items-center rounded-xl border-2 p-1.5',
                      isUp ? 'border-line bg-chalk' : 'border-pitch bg-pitch hover:bg-pitch/90',
                      matched.includes(card.club) && 'border-win',
                    )}
                  >
                    {isUp ? (
                      <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="block aspect-square w-full">
                        <ClubCrest club={CLUBS[card.club].name} className="size-full text-small" />
                      </motion.span>
                    ) : (
                      <span aria-hidden="true" className="font-display text-title font-bold text-chalk/60">?</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          {isOver ? (
            <GameOver
              headline={`I matched every crest in ${moves} moves`}
              game="crest match"
              gameId="crest-match"
              score={crestScore(moves)}
              onReplay={replay}
            />
          ) : null}
        </div>
      )}
    </GameShell>
  );
};
