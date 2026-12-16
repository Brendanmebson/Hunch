import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import Link from 'next/link';
import { HunchWordmark } from '@/components/hunch-mark';
import { LoginFlow } from '@/features/auth/login-flow';
import { safeNextPath } from '@/features/auth/next-path';
import { isDemoMode } from '@/lib/config';

export const metadata: Metadata = pageMetadata({
  title: 'Pick a username',
  description: 'Choose the name your group will see.',
  index: false,
});

type WelcomePageProps = { readonly searchParams: Promise<{ next?: string }> };

/** Signed in but no username yet: after Google, or someone who left before picking one. */
const WelcomePage = async ({ searchParams }: WelcomePageProps) => {
  const { next } = await searchParams;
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
        <LoginFlow next={safeNextPath(next)} isDemo={isDemoMode} googleFailed={false} startAtUsername />
      </div>
    </main>
  );
};

export default WelcomePage;
