'use client';

import { MAX_COIN_REQUEST, MIN_COIN_SEND } from '@hunch/scoring';
import { useId, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { usePeopleMutation } from '@/lib/data/people-queries';
import { useCoinBalanceQuery } from '@/lib/data/queries';
import { socialErrorMessage } from './social-copy';

export type CoinMove = 'send' | 'request';

/** Sends coins to someone, or asks a friend for some. */
export const CoinsModal = ({
  username,
  move,
  onClose,
}: {
  readonly username: string;
  /** Null keeps it closed. */
  readonly move: CoinMove | null;
  readonly onClose: () => void;
}) => {
  const { mutate, isPending } = usePeopleMutation();
  const { data: balance = 0 } = useCoinBalanceQuery();
  const [amount, setAmount] = useState('');
  const id = useId();
  const isRequest = move === 'request';
  const close = () => {
    setAmount('');
    onClose();
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const coins = Number(amount);
    mutate(
      (people) => (isRequest ? people.requestCoins(username, coins) : people.sendCoins(username, coins)),
      {
        onSuccess: () => {
          toast.success(isRequest ? `Asked @${username} for ${coins}` : `Sent ${coins} coins`);
          close();
        },
        onError: (error) => toast.error(socialErrorMessage(error)),
      },
    );
  };
  return (
    <Modal
      open={move !== null}
      onOpenChange={(open) => (open ? null : close())}
      title={isRequest ? `Ask @${username} for coins` : `Send @${username} coins`}
      description={isRequest ? `Up to ${MAX_COIN_REQUEST} at a time.` : `You have ${balance} coins.`}
    >
      <form onSubmit={submit} className="flex gap-2">
        <label htmlFor={id} className="sr-only">
          Coins
        </label>
        <Input
          id={id}
          type="number"
          inputMode="numeric"
          min={MIN_COIN_SEND}
          max={isRequest ? MAX_COIN_REQUEST : balance}
          step={1}
          required
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="Coins"
        />
        <Button type="submit" size="lg" disabled={isPending}>
          {isRequest ? 'Ask' : 'Send'}
        </Button>
      </form>
    </Modal>
  );
};
