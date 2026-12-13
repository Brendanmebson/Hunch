'use client';

import { MessageCircle, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { whatsAppShareUrl } from '@/features/groups/invite';
import { resultLink } from '@/features/share/share-links';
import { Confetti } from './effects';

type GameOverProps = {
  readonly headline: string;
  readonly game: string;
  readonly onReplay: () => void;
};

/** The score, another go, and a dare to send the group. */
export const GameOver = ({ headline, game, onReplay }: GameOverProps) => {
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
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button size="sm" className="bg-referee text-referee-ink hover:bg-referee/90" onClick={share}>
          <MessageCircle aria-hidden="true" />
          Challenge the group
        </Button>
        <Button size="sm" className="bg-white/10 text-chalk hover:bg-white/20" onClick={onReplay}>
          Play again
        </Button>
        <Link href="/missions" className="ml-auto text-small font-semibold underline underline-offset-2">
          Missions
        </Link>
      </div>
    </motion.div>
  );
};
