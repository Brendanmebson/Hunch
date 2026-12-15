'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useId, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthError } from '@/features/auth/auth-service';
import { parseUsername, USERNAME_MAX } from '@/features/auth/credentials';
import { getAuthService } from '@/features/auth/get-auth-service';
import { queryKeys } from '@/lib/data/queries';

const failureMessage = (error: unknown) =>
  error instanceof AuthError && error.failure === 'username_taken'
    ? 'That username is taken. Try another.'
    : 'Couldn’t change your username. Try again.';

/** Changes your username, if nobody else has it. */
export const UsernameForm = ({ current }: { readonly current: string }) => {
  const queryClient = useQueryClient();
  const [value, setValue] = useState(current);
  const [problem, setProblem] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const id = useId();
  const problemId = useId();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseUsername(value);
    if (parsed.kind === 'invalid') return setProblem(parsed.message);
    setIsSaving(true);
    try {
      await getAuthService().setUsername(parsed.value);
      await queryClient.invalidateQueries({ queryKey: queryKeys.session });
      setValue(parsed.value);
      setProblem(null);
      toast.success(`You’re now @${parsed.value}`);
    } catch (error) {
      setProblem(failureMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="my-3">
      <label htmlFor={id} className="mb-1 block text-caption font-semibold">
        Username
      </label>
      <div className="flex gap-2">
        <Input
          id={id}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setProblem(null);
          }}
          maxLength={USERNAME_MAX + 1}
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={problem !== null}
          aria-describedby={problem ? problemId : undefined}
        />
        <Button type="submit" size="lg" disabled={isSaving || value.trim().toLowerCase() === current}>
          {isSaving ? 'Saving…' : 'Change'}
        </Button>
      </div>
      {problem ? (
        <p id={problemId} role="alert" className="mt-1 text-caption text-danger">
          {problem}
        </p>
      ) : null}
    </form>
  );
};
