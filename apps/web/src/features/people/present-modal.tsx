'use client';

import { PRESENTS, type Present } from '@hunch/scoring';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { CoinIcon } from '@/components/coin-icon';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/cn';
import { usePeopleMutation } from '@/lib/data/people-queries';
import { useCoinBalanceQuery } from '@/lib/data/queries';
import { socialErrorMessage } from './social-copy';

const KINDS: readonly { readonly kind: Present['kind']; readonly label: string }[] = [
  { kind: 'gift', label: 'Gifts' },
  { kind: 'wear', label: 'Clothes' },
  { kind: 'stickers', label: 'Stickers' },
  { kind: 'pro', label: 'Pro' },
];

/** Buys a gift, clothes, stickers or a spell of Pro for someone. */
export const PresentModal = ({
  username,
  open,
  onClose,
}: {
  readonly username: string;
  readonly open: boolean;
  readonly onClose: () => void;
}) => {
  const { mutate, isPending } = usePeopleMutation();
  const { data: balance = 0 } = useCoinBalanceQuery();
  const [chosen, setChosen] = useState<Present | null>(null);
  const close = () => {
    setChosen(null);
    onClose();
  };
  const send = () => {
    if (!chosen) return;
    mutate((people) => people.sendPresent(username, chosen.id), {
      onSuccess: () => {
        toast.success(`Sent ${chosen.name} to @${username}`);
        close();
      },
      onError: (error) => toast.error(socialErrorMessage(error)),
    });
  };
  return (
    <Modal
      open={open}
      onOpenChange={(next) => (next ? null : close())}
      title={`A present for @${username}`}
      description={`You have ${balance} coins.`}
    >
      <Tabs defaultValue="gift" onValueChange={() => setChosen(null)}>
        <TabsList aria-label="Kind of present">
          {KINDS.map(({ kind, label }) => (
            <TabsTrigger key={kind} value={kind}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {KINDS.map(({ kind }) => (
          <TabsContent key={kind} value={kind}>
            <ul className="grid max-h-[40dvh] grid-cols-2 gap-2 overflow-y-auto">
              {PRESENTS.filter((present) => present.kind === kind).map((present) => (
                <li key={present.id} className="grid">
                  <button
                    type="button"
                    aria-pressed={chosen?.id === present.id}
                    disabled={balance < present.price}
                    onClick={() => setChosen(present)}
                    className={cn(
                      'flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border-2 p-2 text-center text-caption font-semibold disabled:opacity-40',
                      chosen?.id === present.id ? 'border-pick bg-pick/10' : 'border-line hover:border-pick',
                    )}
                  >
                    {present.name}
                    <span className="flex items-center gap-1 text-mute tabular-nums">
                      <CoinIcon className="size-3.5" />
                      {present.price}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </TabsContent>
        ))}
      </Tabs>
      <Button size="lg" className="mt-4 w-full" disabled={!chosen || isPending} onClick={send}>
        {chosen ? `Send ${chosen.name}` : 'Choose a present'}
      </Button>
      {PRESENTS.every((present) => balance < present.price) ? (
        <p className="mt-2 text-small text-mute">
          Not enough coins yet.{' '}
          <Link href="/missions" className="font-semibold text-ink underline underline-offset-2">
            Earn some
          </Link>
        </p>
      ) : null}
    </Modal>
  );
};
