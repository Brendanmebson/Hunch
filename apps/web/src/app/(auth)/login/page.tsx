import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import Link from 'next/link';
import { HunchWordmark } from '@/components/hunch-mark';
import { LoginFlow } from '@/features/auth/login-flow';
import { safeNextPath } from '@/features/auth/next-path';
import { isDemoMode } from '@/lib/config';

export const metadata: Metadata = pageMetadata({
  title: 'Sign in',
  description: 'Sign in to call every match with your group.',
  index: false,
});

type LoginPageProps = { readonly searchParams: Promise<{ next?: string; error?: string }> };

const LoginPage = async ({ searchParams }: LoginPageProps) => {
  const { next, error } = await searchParams;
  return (
    <main className="mx-auto flex min-h-dvh max-w-[26rem] flex-col px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-10">
      <Link
        href="/"
        aria-label="Hunch home"
        className="inline-flex min-h-11 items-center self-start text-[1.375rem]"
      >
        <HunchWordmark />
      </Link>
      <div className="my-auto pt-8">
        <LoginFlow
          next={safeNextPath(next)}
          isDemo={isDemoMode}
          googleFailed={error === 'google'}
          startAtUsername={false}
        />
        <p className="mt-5 px-2 text-center text-caption text-mute">
          No odds, no stakes. Other players never see your email.
        </p>
      </div>
    </main>
  );
};

export default LoginPage;
