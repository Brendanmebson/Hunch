'use client';

import { bonusLabel } from '@hunch/scoring';
import { motion } from 'motion/react';
import { CoinIcon } from '@/components/coin-icon';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { cn } from '@/lib/cn';
import { useRewardRevealStore, type RewardReveal } from './reward-reveal-store';
import { useCountUp } from './use-count-up';

const BASE_FLIP_MS = 350;
const BONUS_FLIP_MS = 1100;
const TOTAL_MS = 1900;

type CardProps = {
  readonly heading: string;
  readonly value: string;
  readonly note: string;
  readonly delayMs: number;
  readonly isLucky?: boolean;
};

/** A face-down card that turns over to show its number. */
const RevealCard = ({ heading, value, note, delayMs, isLucky = false }: CardProps) => (
  <motion.div
    initial={{ rotateY: 180, opacity: 0.6 }}
    animate={{ rotateY: 0, opacity: 1 }}
    transition={{ delay: delayMs / 1000, type: 'spring', stiffness: 140, damping: 16 }}
    style={{ transformStyle: 'preserve-3d' }}
    className={cn(
      'grid min-h-28 place-items-center rounded-xl border-2 p-3 text-center',
      isLucky ? 'border-referee-deep bg-referee text-referee-ink' : 'border-line bg-soft',
    )}
  >
    <div>
      <p className="text-micro font-semibold tracking-wide uppercase opacity-75">{heading}</p>
      <p className="font-display text-title font-bold tabular-nums">{value}</p>
      <p className="text-caption opacity-80">{note}</p>
    </div>
  </motion.div>
);

const RevealBody = ({ reveal, onDone }: { readonly reveal: RewardReveal; readonly onDone: () => void }) => {
  const bonus = reveal.total - reveal.base;
  const label = bonusLabel(reveal.base, bonus);
  const total = useCountUp(reveal.total, TOTAL_MS, true);
  return (
    <div className="mt-4 grid gap-4">
      <div className="grid grid-cols-2 gap-3 [perspective:800px]">
        <RevealCard heading="Reward" value={`+${reveal.base}`} note={reveal.title} delayMs={BASE_FLIP_MS} />
        <RevealCard
          heading="Bonus"
          value={bonus > 0 ? `+${bonus}` : '+0'}
          note={label ?? 'Not this time'}
          delayMs={BONUS_FLIP_MS}
          isLucky={bonus > 0}
        />
      </div>
      <p className="flex items-center justify-center gap-2 font-display text-[2rem] leading-none font-bold tabular-nums">
        <CoinIcon className="size-8" />+{total}
      </p>
      <p className="text-center text-small text-mute">
        {bonus > 0
          ? `${label}! The bonus is a surprise, the reward itself is guaranteed.`
          : 'The reward is guaranteed. A bonus turns up now and then, so keep claiming.'}
      </p>
      <Button onClick={onDone}>Collect</Button>
    </div>
  );
};

/** The claim moment: the reward card turns over, then the bonus card, then the total counts up. */
export const RewardRevealHost = () => {
  const reveal = useRewardRevealStore((state) => state.current);
  const clear = useRewardRevealStore((state) => state.clear);
  return (
    <Modal
      open={reveal !== null}
      onOpenChange={(open) => {
        if (!open) clear();
      }}
      title="Coins collected"
      description="What this claim paid."
    >
      {reveal ? <RevealBody key={`${reveal.title}-${reveal.total}`} reveal={reveal} onDone={clear} /> : null}
    </Modal>
  );
};
