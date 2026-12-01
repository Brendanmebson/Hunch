'use client';

import { useRouter } from 'next/navigation';
import { useId, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AUTH_FAILURE_MESSAGES, GOOGLE_FAILED_MESSAGE } from './auth-copy';
import { AuthError } from './auth-service';
import { getAuthService } from './get-auth-service';
import { GoogleMark } from './google-mark';
import { formatPhoneNumber, isCompleteCode, OTP_LENGTH, parsePhoneNumber } from './phone';
import { formatCountdown, useResendCountdown } from './use-resend-countdown';

type Step = { readonly kind: 'phone' } | { readonly kind: 'code'; readonly phone: string };

type Attempt<T> = { readonly ok: true; readonly value: T } | { readonly ok: false };

type LoginFlowProps = {
  readonly next: string;
  readonly isDemo: boolean;
  readonly googleFailed: boolean;
};

const messageFor = (error: unknown): string =>
  error instanceof AuthError ? AUTH_FAILURE_MESSAGES[error.failure] : AUTH_FAILURE_MESSAGES.unknown;

export const LoginFlow = ({ next, isDemo, googleFailed }: LoginFlowProps) => {
  const router = useRouter();
  const [step, setStep] = useState<Step>({ kind: 'phone' });
  const [lastPhone, setLastPhone] = useState('');
  const [error, setError] = useState<string | null>(googleFailed ? GOOGLE_FAILED_MESSAGE : null);
  const [isBusy, setIsBusy] = useState(false);

  /**
   * Runs one sign-in step. On failure it shows the reason and frees the form.
   * On success the form stays busy: the caller either moves on or the page is
   * already leaving, and a second click mustn't start another attempt.
   */
  const attempt = async <T,>(action: () => Promise<T>): Promise<Attempt<T>> => {
    setIsBusy(true);
    setError(null);
    try {
      return { ok: true, value: await action() };
    } catch (caught) {
      setError(messageFor(caught));
      setIsBusy(false);
      return { ok: false };
    }
  };

  const enterApp = () => {
    router.replace(next);
    router.refresh();
  };

  const sendCode = async (phone: string) => {
    const sent = await attempt(() => getAuthService().sendPhoneCode(phone));
    if (!sent.ok) return;
    setLastPhone(formatPhoneNumber(phone));
    setStep({ kind: 'code', phone });
    setIsBusy(false);
  };

  const verifyCode = (phone: string) => async (code: string) => {
    const verified = await attempt(() => getAuthService().verifyPhoneCode(phone, code));
    if (verified.ok) enterApp();
    return verified.ok;
  };

  const resendCode = (phone: string) => async () => {
    const sent = await attempt(() => getAuthService().sendPhoneCode(phone));
    if (sent.ok) setIsBusy(false);
    return sent.ok;
  };

  const continueWithGoogle = async () => {
    const started = await attempt(() => getAuthService().signInWithGoogle(next));
    if (started.ok && started.value !== 'redirecting') enterApp();
  };

  return (
    <div className="rounded-xxl bg-surface p-6 shadow-card sm:p-8">
      {step.kind === 'phone' ? (
        <PhoneStep
          defaultPhone={lastPhone}
          isBusy={isBusy}
          error={error}
          onSubmit={(phone) => void sendCode(phone)}
          onInvalid={setError}
        />
      ) : (
        <CodeStep
          phone={step.phone}
          isBusy={isBusy}
          error={error}
          onVerify={verifyCode(step.phone)}
          onResend={resendCode(step.phone)}
          onChangeNumber={() => {
            setError(null);
            setStep({ kind: 'phone' });
          }}
        />
      )}

      {step.kind === 'phone' ? (
        <>
          <div className="my-5 flex items-center gap-3 text-caption text-mute" aria-hidden="true">
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </div>
          <Button
            variant="ghost"
            size="lg"
            className="w-full"
            disabled={isBusy}
            onClick={() => void continueWithGoogle()}
          >
            <GoogleMark />
            Continue with Google
          </Button>
        </>
      ) : null}

      {isDemo ? (
        <p className="mt-5 rounded-lg bg-soft px-3.5 py-2.5 text-caption text-ink">
          <strong className="font-semibold">Demo mode.</strong> No texts are sent. Any 6-digit code signs you
          in.
        </p>
      ) : null}
    </div>
  );
};

type PhoneStepProps = {
  readonly defaultPhone: string;
  readonly isBusy: boolean;
  readonly error: string | null;
  readonly onSubmit: (phone: string) => void;
  readonly onInvalid: (message: string) => void;
};

const PhoneStep = ({ defaultPhone, isBusy, error, onSubmit, onInvalid }: PhoneStepProps) => {
  const inputId = useId();
  const errorId = useId();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isBusy) return;
    const value = new FormData(event.currentTarget).get('phone');
    const parsed = parsePhoneNumber(typeof value === 'string' ? value : '');
    if (parsed.kind === 'invalid') onInvalid(parsed.message);
    else onSubmit(parsed.e164);
  };

  return (
    <form onSubmit={submit} noValidate>
      <h1 className="font-hero text-section leading-none font-extrabold tracking-[-0.015em] italic">
        Sign in
      </h1>
      <p className="mt-2 text-small text-mute">
        We’ll text you a code. New to Hunch? This creates your account.
      </p>
      <label htmlFor={inputId} className="mt-6 mb-1.5 block text-small font-semibold">
        Phone number
      </label>
      <Input
        id={inputId}
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="0803 123 4567"
        defaultValue={defaultPhone}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        disabled={isBusy}
      />
      <FormError id={errorId} message={error} />
      <Button type="submit" size="lg" className="mt-4 w-full" disabled={isBusy}>
        {isBusy ? 'Sending…' : 'Text me a code'}
      </Button>
    </form>
  );
};

type CodeStepProps = {
  readonly phone: string;
  readonly isBusy: boolean;
  readonly error: string | null;
  /** Resolves false when the code was wrong, so the box can be cleared for another try. */
  readonly onVerify: (code: string) => Promise<boolean>;
  readonly onResend: () => Promise<boolean>;
  readonly onChangeNumber: () => void;
};

const CodeStep = ({ phone, isBusy, error, onVerify, onResend, onChangeNumber }: CodeStepProps) => {
  const inputId = useId();
  const errorId = useId();
  const [code, setCode] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const { secondsLeft, restart } = useResendCountdown();

  const verify = async (candidate: string) => {
    if (isBusy || !isCompleteCode(candidate)) return;
    setNotice(null);
    const verified = await onVerify(candidate);
    if (!verified) setCode('');
  };

  const updateCode = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, OTP_LENGTH);
    setCode(digits);
    if (isCompleteCode(digits)) void verify(digits);
  };

  const resend = async () => {
    const sent = await onResend();
    if (!sent) return;
    restart();
    setNotice(`New code sent to ${formatPhoneNumber(phone)}.`);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void verify(code);
  };

  return (
    <form onSubmit={submit} noValidate>
      <h1 className="font-hero text-section leading-none font-extrabold tracking-[-0.015em] italic">
        Enter the code
      </h1>
      <p className="mt-2 text-small text-mute">
        We texted a {OTP_LENGTH}-digit code to{' '}
        <span className="font-semibold text-ink">{formatPhoneNumber(phone)}</span>.{' '}
        <button
          type="button"
          onClick={onChangeNumber}
          disabled={isBusy}
          className="inline-flex min-h-11 items-center font-semibold text-pick underline-offset-4 hover:underline"
        >
          Change number
        </button>
      </p>
      <label htmlFor={inputId} className="mt-4 mb-1.5 block text-small font-semibold">
        Code
      </label>
      <Input
        id={inputId}
        name="code"
        value={code}
        onChange={(event) => updateCode(event.target.value)}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={OTP_LENGTH}
        placeholder="123456"
        disabled={isBusy}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="text-center font-display text-score tracking-[0.4em] tabular-nums placeholder:tracking-[0.4em]"
        autoFocus
      />
      <FormError id={errorId} message={error} />
      <Button type="submit" size="lg" className="mt-4 w-full" disabled={isBusy || !isCompleteCode(code)}>
        {isBusy ? 'Checking…' : 'Sign in'}
      </Button>
      <div className="mt-3 text-center text-caption text-mute" aria-live="polite">
        {notice ? <p className="font-medium text-pick">{notice}</p> : null}
        {secondsLeft > 0 ? (
          <p>Didn’t get it? You can send a new code in {formatCountdown(secondsLeft)}.</p>
        ) : (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void resend()}
            className="inline-flex min-h-11 items-center font-semibold text-pick underline-offset-4 hover:underline"
          >
            Send a new code
          </button>
        )}
      </div>
    </form>
  );
};

const FormError = ({ id, message }: { readonly id: string; readonly message: string | null }) => (
  <p id={id} role="alert" className="mt-2 min-h-5 text-caption font-medium text-danger">
    {message}
  </p>
);
