'use client';

import { COIN_REQUESTS_PER_DAY, DAILY_COIN_SEND_LIMIT } from '@hunch/scoring';
import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Modal } from '@/components/ui/dialog';
import { cn } from '@/lib/cn';

const RULES = [
  'Banter is welcome. Insults, threats and hate are not.',
  'No links, adverts or selling. Messages with links don’t send.',
  'Strangers get one message to you, as a request. You choose whether to answer.',
  `Coins are for fun, never for money. You can send ${DAILY_COIN_SEND_LIMIT} a day and ask ${COIN_REQUESTS_PER_DAY} times a day.`,
  'Never share your sign-in code. Nobody at Hunch will ask for it.',
  'Block or report anyone from their profile. They aren’t told.',
] as const;

export const SafetyGuide = ({ className }: { readonly className?: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'inline-flex min-h-11 items-center gap-1.5 text-small font-semibold underline underline-offset-2',
          className,
        )}
      >
        <ShieldCheck aria-hidden="true" className="size-4" />
        Staying safe
      </button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Staying safe"
        description="The house rules for following and messaging."
      >
        <ul className="grid list-disc gap-2 pl-5 text-small">
          {RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </Modal>
    </>
  );
};
