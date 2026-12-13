'use client';

import Link from 'next/link';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

type ErrorPageProps = { readonly reset: () => void };

const ErrorPage = ({ reset }: ErrorPageProps) => (
  <main className="mx-auto flex min-h-dvh max-w-[28rem] flex-col items-center justify-center gap-4 px-6 text-center">
    <p className="font-hero text-[3.5rem] leading-none font-extrabold text-ink italic">Red card</p>
    <p className="text-body text-mute">Something went wrong on our side. Your picks are safe. Try again.</p>
    <div className="flex gap-3">
      <Button onClick={reset}>Try again</Button>
      <Link href="/" className={cn(buttonVariants({ variant: 'ghost' }))}>
        Home
      </Link>
    </div>
  </main>
);

export default ErrorPage;
