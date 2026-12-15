'use client';

import { useRouter } from 'next/navigation';
import { useId, useState, type FormEvent } from 'react';
import { DEFAULT_OUTFIT, type Outfit } from '@hunch/scoring';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ClubKitPreview } from '@/features/profile/club-kit-preview';
import { ClubPicker } from '@/features/profile/club-picker';
import { KitNumberField } from '@/features/profile/kit-number-field';
import { createDataSource } from '@/lib/data/create-data-source';
import { AUTH_FAILURE_MESSAGES, GOOGLE_FAILED_MESSAGE } from './auth-copy';
import { CharacterStep } from './character-step';
import { FormError } from './form-error';
import { AuthError, type HunchSession } from './auth-service';
import { isCompleteCode, OTP_LENGTH, parseEmail, parseUsername, USERNAME_MAX } from './credentials';
import { getAuthService } from './get-auth-service';
import { GoogleMark } from './google-mark';
import { formatCountdown, useResendCountdown } from './use-resend-countdown';

type Step =
  | { readonly kind: 'email' }
  | { readonly kind: 'code'; readonly email: string }
  | { readonly kind: 'username' }
  | { readonly kind: 'character' }
  | { readonly kind: 'club' }
  | { readonly kind: 'number' };

type Attempt<T> = { readonly ok: true; readonly value: T } | { readonly ok: false };

type LoginFlowProps = {
  readonly next: string;
  readonly isDemo: boolean;
  readonly googleFailed: boolean;
  /** Signed in already (back from Google, or left before picking one) but without a username. */
  readonly startAtUsername: boolean;
};

const messageFor = (error: unknown): string =>
  error instanceof AuthError ? AUTH_FAILURE_MESSAGES[error.failure] : AUTH_FAILURE_MESSAGES.unknown;

export const LoginFlow = ({ next, isDemo, googleFailed, startAtUsername }: LoginFlowProps) => {
  const router = useRouter();
  const [step, setStep] = useState<Step>(startAtUsername ? { kind: 'username' } : { kind: 'email' });
  const [lastEmail, setLastEmail] = useState('');
  /** The character they just made, so the club step can show it in each kit. */
  const [characterOutfit, setCharacterOutfit] = useState<Outfit>(DEFAULT_OUTFIT);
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

  /** New players pick a username before they're let in; returning ones go straight through. */
  const continueAs = (session: HunchSession) => {
    if (session.username) {
      enterApp();
      return;
    }
    setStep({ kind: 'username' });
    setIsBusy(false);
  };

  const sendCode = async (email: string) => {
    const sent = await attempt(() => getAuthService().sendEmailCode(email));
    if (!sent.ok) return;
    setLastEmail(email);
    setStep({ kind: 'code', email });
    setIsBusy(false);
  };

  const verifyCode = (email: string) => async (code: string) => {
    const verified = await attempt(() => getAuthService().verifyEmailCode(email, code));
    if (verified.ok) continueAs(verified.value);
    return verified.ok;
  };

  const resendCode = (email: string) => async () => {
    const sent = await attempt(() => getAuthService().sendEmailCode(email));
    if (sent.ok) setIsBusy(false);
    return sent.ok;
  };

  const continueWithGoogle = async () => {
    const started = await attempt(() => getAuthService().signInWithGoogle(next));
    if (started.ok && started.value !== 'redirecting') continueAs(started.value);
  };

  const saveUsername = async (username: string) => {
    const saved = await attempt(() => getAuthService().setUsername(username));
    if (!saved.ok) return;
    setStep({ kind: 'character' });
    setIsBusy(false);
  };

  const goToNumber = () => {
    setError(null);
    setStep({ kind: 'number' });
    setIsBusy(false);
  };

  const saveNumber = async (kitNumber: number | null) => {
    const saved = await attempt(async () => {
      const source = createDataSource();
      const { outfit } = await source.getProfile();
      await source.saveOutfit({ ...outfit, kitNumber });
    });
    if (saved.ok) enterApp();
  };

  const goToClub = () => {
    setError(null);
    setStep({ kind: 'club' });
    setIsBusy(false);
  };

  const saveCharacter = async (outfit: Outfit) => {
    const saved = await attempt(() => createDataSource().saveOutfit(outfit));
    if (saved.ok) {
      setCharacterOutfit(outfit);
      goToClub();
    }
  };

  const saveClub = async (club: string) => {
    const saved = await attempt(() => createDataSource().setFavouriteClub(club));
    if (saved.ok) goToNumber();
  };

  return (
    <div className="rounded-xxl bg-surface p-6 shadow-card sm:p-8">
      {step.kind === 'email' ? (
        <EmailStep
          defaultEmail={lastEmail}
          isBusy={isBusy}
          error={error}
          onSubmit={(email) => void sendCode(email)}
          onInvalid={setError}
        />
      ) : null}
      {step.kind === 'code' ? (
        <CodeStep
          email={step.email}
          isBusy={isBusy}
          error={error}
          onVerify={verifyCode(step.email)}
          onResend={resendCode(step.email)}
          onChangeEmail={() => {
            setError(null);
            setStep({ kind: 'email' });
          }}
        />
      ) : null}
      {step.kind === 'username' ? (
        <UsernameStep
          isBusy={isBusy}
          error={error}
          onSubmit={(username) => void saveUsername(username)}
          onInvalid={setError}
        />
      ) : null}

      {step.kind === 'character' ? (
        <CharacterStep
          isBusy={isBusy}
          error={error}
          onSubmit={(outfit) => void saveCharacter(outfit)}
          onSkip={goToClub}
        />
      ) : null}

      {step.kind === 'club' ? (
        <ClubStep
          outfit={characterOutfit}
          isBusy={isBusy}
          error={error}
          onSubmit={(club) => void saveClub(club)}
          onSkip={goToNumber}
        />
      ) : null}

      {step.kind === 'number' ? (
        <NumberStep
          isBusy={isBusy}
          error={error}
          onSubmit={(value) => void saveNumber(value)}
          onSkip={enterApp}
        />
      ) : null}

      {step.kind === 'email' ? (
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
          <HouseRules />
        </>
      ) : null}

      {isDemo && (step.kind === 'email' || step.kind === 'code') ? (
        <p className="mt-5 rounded-lg bg-soft px-3.5 py-2.5 text-caption text-ink">
          <strong className="font-semibold">Demo mode.</strong> No emails are sent. Any 6-digit code signs you
          in.
        </p>
      ) : null}
    </div>
  );
};

const RULES = [
  'No money, no odds. Just bragging rights.',
  'Banter yes, bullying no.',
  'Gloat after a good call. Briefly.',
] as const;

const TERM_LINK = 'font-semibold text-pick underline underline-offset-4';

/** The terms, the fun way. Signing in or up accepts them. */
const HouseRules = () => (
  <div className="mt-5 rounded-lg bg-soft px-3.5 py-3 text-caption text-ink">
    <p className="font-display text-title font-bold">The house rules</p>
    <ul className="mt-1 grid gap-0.5">
      {RULES.map((rule) => (
        <li key={rule}>{rule}</li>
      ))}
    </ul>
    <p className="mt-2 text-mute">
      By continuing you agree to have fun, to our{' '}
      <a href="/terms" target="_blank" className={TERM_LINK}>
        Terms
      </a>{' '}
      and{' '}
      <a href="/privacy" target="_blank" className={TERM_LINK}>
        Privacy Policy
      </a>
      , and that you’re 16 or over.
    </p>
  </div>
);

type EmailStepProps = {
  readonly defaultEmail: string;
  readonly isBusy: boolean;
  readonly error: string | null;
  readonly onSubmit: (email: string) => void;
  readonly onInvalid: (message: string) => void;
};

const EmailStep = ({ defaultEmail, isBusy, error, onSubmit, onInvalid }: EmailStepProps) => {
  const inputId = useId();
  const errorId = useId();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isBusy) return;
    const value = new FormData(event.currentTarget).get('email');
    const parsed = parseEmail(typeof value === 'string' ? value : '');
    if (parsed.kind === 'invalid') onInvalid(parsed.message);
    else onSubmit(parsed.value);
  };

  return (
    <form onSubmit={submit} noValidate>
      <h1 className="font-hero text-section leading-none font-extrabold tracking-[-0.015em] italic">
        Sign in
      </h1>
      <p className="mt-2 text-small text-mute">
        We’ll email you a code. New to Hunch? This creates your account.
      </p>
      <label htmlFor={inputId} className="mt-6 mb-1.5 block text-small font-semibold">
        Email
      </label>
      <Input
        id={inputId}
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="you@example.com"
        defaultValue={defaultEmail}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        disabled={isBusy}
      />
      <FormError id={errorId} message={error} />
      <Button type="submit" size="lg" className="mt-4 w-full" disabled={isBusy}>
        {isBusy ? 'Sending…' : 'Email me a code'}
      </Button>
    </form>
  );
};

type CodeStepProps = {
  readonly email: string;
  readonly isBusy: boolean;
  readonly error: string | null;
  /** Resolves false when the code was wrong, so the box can be cleared for another try. */
  readonly onVerify: (code: string) => Promise<boolean>;
  readonly onResend: () => Promise<boolean>;
  readonly onChangeEmail: () => void;
};

const CodeStep = ({ email, isBusy, error, onVerify, onResend, onChangeEmail }: CodeStepProps) => {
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
    setNotice(`New code sent to ${email}.`);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void verify(code);
  };

  return (
    <form onSubmit={submit} noValidate>
      <h1 className="font-hero text-section leading-none font-extrabold tracking-[-0.015em] italic">
        Check your email
      </h1>
      <p className="mt-2 text-small text-mute">
        We sent a {OTP_LENGTH}-digit code to <span className="font-semibold break-all text-ink">{email}</span>
        .{' '}
        <button
          type="button"
          onClick={onChangeEmail}
          disabled={isBusy}
          className="inline-flex min-h-11 items-center font-semibold text-pick underline-offset-4 hover:underline"
        >
          Change email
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
          <p>Didn’t get it? Check spam, or send a new code in {formatCountdown(secondsLeft)}.</p>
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

type UsernameStepProps = {
  readonly isBusy: boolean;
  readonly error: string | null;
  readonly onSubmit: (username: string) => void;
  readonly onInvalid: (message: string) => void;
};

const UsernameStep = ({ isBusy, error, onSubmit, onInvalid }: UsernameStepProps) => {
  const inputId = useId();
  const hintId = useId();
  const errorId = useId();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isBusy) return;
    const value = new FormData(event.currentTarget).get('username');
    const parsed = parseUsername(typeof value === 'string' ? value : '');
    if (parsed.kind === 'invalid') onInvalid(parsed.message);
    else onSubmit(parsed.value);
  };

  return (
    <form onSubmit={submit} noValidate>
      <h1 className="font-hero text-section leading-none font-extrabold tracking-[-0.015em] italic">
        Pick a username
      </h1>
      <p className="mt-2 text-small text-mute">It’s how friends see you in groups, chat and on the table.</p>
      <label htmlFor={inputId} className="mt-6 mb-1.5 block text-small font-semibold">
        Username
      </label>
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-body text-mute"
        >
          @
        </span>
        <Input
          id={inputId}
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={USERNAME_MAX + 1}
          placeholder="naija_caller"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          disabled={isBusy}
          className="pl-8"
          autoFocus
        />
      </div>
      <p id={hintId} className="mt-1.5 text-caption text-mute">
        3 to 20 letters, numbers or underscores.
      </p>
      <FormError id={errorId} message={error} />
      <Button type="submit" size="lg" className="mt-4 w-full" disabled={isBusy}>
        {isBusy ? 'Saving…' : 'Continue'}
      </Button>
    </form>
  );
};

type ClubStepProps = {
  readonly outfit: Outfit;
  readonly isBusy: boolean;
  readonly error: string | null;
  readonly onSubmit: (club: string) => void;
  readonly onSkip: () => void;
};

/** The last sign-up step: the club they support. Their character's free kit wears its colours. */
const ClubStep = ({ outfit, isBusy, error, onSubmit, onSkip }: ClubStepProps) => {
  const errorId = useId();
  const [club, setClub] = useState<string | null>(null);
  return (
    <div>
      <h1 className="font-hero text-section leading-none font-extrabold tracking-[-0.015em] italic">
        Who do you support?
      </h1>
      <p className="mt-2 mb-5 text-small text-mute">
        It goes on your profile, and your character’s free kit wears their colours. You can change it later.
      </p>
      <ClubKitPreview outfit={outfit} club={club} />
      <ClubPicker value={club} onChange={setClub} disabled={isBusy} />
      <FormError id={errorId} message={error} />
      <Button
        size="lg"
        className="mt-2 w-full"
        disabled={isBusy || !club}
        aria-describedby={error ? errorId : undefined}
        onClick={() => {
          if (club) onSubmit(club);
        }}
      >
        {isBusy ? 'Saving…' : club ? `Continue with ${club}` : 'Pick a club'}
      </Button>
      <button
        type="button"
        disabled={isBusy}
        onClick={onSkip}
        className="mt-2 inline-flex min-h-11 w-full items-center justify-center text-caption font-semibold text-mute underline-offset-4 hover:underline"
      >
        Skip for now
      </button>
    </div>
  );
};

type NumberStepProps = {
  readonly isBusy: boolean;
  readonly error: string | null;
  readonly onSubmit: (kitNumber: number) => void;
  readonly onSkip: () => void;
};

/** The very last sign-up step: the favourite number printed on their club shorts. */
const NumberStep = ({ isBusy, error, onSubmit, onSkip }: NumberStepProps) => {
  const errorId = useId();
  const [kitNumber, setKitNumber] = useState<number | null>(null);
  return (
    <div>
      <h1 className="font-hero text-section leading-none font-extrabold tracking-[-0.015em] italic">
        What’s your number?
      </h1>
      <p className="mt-2 mb-5 text-small text-mute">
        Your favourite number, 1 to 99. It goes on your character’s club shorts. You can change it later.
      </p>
      <KitNumberField value={kitNumber} onChange={setKitNumber} disabled={isBusy} />
      <FormError id={errorId} message={error} />
      <Button
        size="lg"
        className="mt-4 w-full"
        disabled={isBusy || kitNumber === null}
        aria-describedby={error ? errorId : undefined}
        onClick={() => {
          if (kitNumber !== null) onSubmit(kitNumber);
        }}
      >
        {isBusy ? 'Saving…' : kitNumber === null ? 'Pick a number' : `Wear number ${kitNumber}`}
      </Button>
      <button
        type="button"
        disabled={isBusy}
        onClick={onSkip}
        className="mt-2 inline-flex min-h-11 w-full items-center justify-center text-caption font-semibold text-mute underline-offset-4 hover:underline"
      >
        Skip for now
      </button>
    </div>
  );
};
