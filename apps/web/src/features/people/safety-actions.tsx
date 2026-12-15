'use client';

import { useId, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { Modal } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { usePeopleMutation } from '@/lib/data/people-queries';
import { socialErrorMessage } from './social-copy';
import { SafetyGuide } from './safety-guide';

const onError = (error: unknown) => toast.error(socialErrorMessage(error));

/** Block, unblock and report, with the house rules beside them. */
export const SafetyActions = ({
  username,
  isBlocked,
}: {
  readonly username: string;
  readonly isBlocked: boolean;
}) => {
  const { mutate, isPending } = usePeopleMutation();
  const [isReporting, setIsReporting] = useState(false);
  const [reason, setReason] = useState('');
  const id = useId();
  const setBlocked = (blocked: boolean) =>
    mutate((people) => people.setBlocked(username, blocked), {
      onSuccess: () => toast.success(blocked ? `Blocked @${username}` : `Unblocked @${username}`),
      onError,
    });
  const report = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutate((people) => people.report(username, reason), {
      onSuccess: () => {
        toast.success('Report sent. Thank you.');
        setReason('');
        setIsReporting(false);
      },
      onError,
    });
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <SafetyGuide />
      {isBlocked ? (
        <Button variant="ghost" size="sm" disabled={isPending} onClick={() => setBlocked(false)}>
          Unblock
        </Button>
      ) : (
        <ConfirmButton
          title={`Block @${username}?`}
          description="You’ll stop following each other and their messages will be hidden."
          confirmLabel="Block"
          onConfirm={() => setBlocked(true)}
          disabled={isPending}
        >
          Block
        </ConfirmButton>
      )}
      <Button variant="ghost" size="sm" onClick={() => setIsReporting(true)}>
        Report
      </Button>
      <Modal
        open={isReporting}
        onOpenChange={setIsReporting}
        title={`Report @${username}`}
        description="Say what happened. They aren’t told."
      >
        <form onSubmit={report} className="grid gap-2">
          <label htmlFor={id} className="sr-only">
            What happened
          </label>
          <Input
            id={id}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={200}
            placeholder="Spam, abuse, pretending to be someone"
            required
          />
          <Button type="submit" size="lg" disabled={isPending}>
            Send report
          </Button>
        </form>
      </Modal>
    </div>
  );
};
