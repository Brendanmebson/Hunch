'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  useConfirmWhatsAppMutation,
  useRemoveWhatsAppMutation,
  useStartWhatsAppMutation,
  useWhatsAppQuery,
} from '@/lib/data/queries';
import { parsePhone } from './phone';

const SEND_PROBLEMS = {
  too_soon: 'Wait a minute before asking for another code.',
  too_many: 'Too many codes today. Try again tomorrow.',
  unavailable: 'WhatsApp reminders aren’t switched on yet. You’ll get them by email.',
  failed: 'Couldn’t send a code to that number. Check it and try again.',
} as const;

const Problem = ({ text }: { readonly text: string | null }) =>
  text ? (
    <p role="alert" className="mt-1 text-small text-danger">
      {text}
    </p>
  ) : null;

/** The second step: type back the code that was sent to the number. */
const CodeForm = ({
  phone,
  demoCode,
  onBack,
}: {
  readonly phone: string;
  readonly demoCode: string | undefined;
  readonly onBack: () => void;
}) => {
  const confirm = useConfirmWhatsAppMutation();
  const [code, setCode] = useState('');
  const problem = confirm.isError
    ? 'Couldn’t check that. Try again.'
    : confirm.data === 'wrong'
      ? 'That isn’t the code. Check the message and try again.'
      : confirm.data === 'expired'
        ? 'That code has run out. Ask for a new one.'
        : null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    confirm.mutate(code.trim(), { onSuccess: (result) => void (result === 'verified' && onBack()) });
  };

  return (
    <form className="mt-3 max-w-md" onSubmit={submit}>
      <label htmlFor="whatsapp-code" className="text-small font-semibold">
        Enter the 6-digit code sent to {phone}
      </label>
      <div className="mt-1 flex gap-2">
        <Input
          id="whatsapp-code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={(event) => setCode(event.target.value)}
        />
        <Button type="submit" disabled={confirm.isPending || code.trim().length !== 6}>
          Confirm
        </Button>
      </div>
      {demoCode ? (
        <p className="mt-1 text-caption text-mute">Demo: no message is sent. The code is {demoCode}.</p>
      ) : null}
      <Problem text={problem} />
      <Button type="button" variant="ghost" size="sm" className="mt-1" onClick={onBack}>
        Use a different number
      </Button>
    </form>
  );
};

/** Optional: reminders on WhatsApp instead of email. The number is used only once its code is confirmed. */
export const WhatsAppField = () => {
  const { data: saved } = useWhatsAppQuery();
  const start = useStartWhatsAppMutation();
  const remove = useRemoveWhatsAppMutation();
  const [draft, setDraft] = useState('');
  const [isInvalid, setInvalid] = useState(false);
  if (saved === undefined) return null;

  if (saved)
    return (
      <div className="mt-3 flex flex-wrap items-center gap-3 text-small">
        <span>
          Reminders go to WhatsApp on <span className="font-semibold">{saved}</span>.
        </span>
        <Button variant="ghost" size="sm" disabled={remove.isPending} onClick={() => remove.mutate()}>
          Remove number
        </Button>
      </div>
    );

  if (start.data?.status === 'sent' && start.variables)
    return <CodeForm phone={start.variables} demoCode={start.data.demoCode} onBack={start.reset} />;

  const problem = isInvalid
    ? 'Enter the number with its country code, like +234…'
    : start.isError
      ? 'Couldn’t send a code. Try again.'
      : start.data && start.data.status !== 'sent'
        ? SEND_PROBLEMS[start.data.status]
        : null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const phone = parsePhone(draft);
    setInvalid(!phone);
    if (phone) start.mutate(phone);
  };

  return (
    <form className="mt-3 max-w-md" onSubmit={submit}>
      <label htmlFor="whatsapp" className="text-small font-semibold">
        Prefer WhatsApp? Add your number
      </label>
      <div className="mt-1 flex gap-2">
        <Input
          id="whatsapp"
          type="tel"
          autoComplete="tel"
          placeholder="+234 801 234 5678"
          value={draft}
          aria-invalid={isInvalid}
          onChange={(event) => setDraft(event.target.value)}
        />
        <Button type="submit" disabled={start.isPending}>
          Send code
        </Button>
      </div>
      <p className="mt-1 text-caption text-mute">
        We send a code to check the number is yours. Confirming it means you agree to get pick reminders from
        Hunch on WhatsApp.
      </p>
      <Problem text={problem} />
    </form>
  );
};
