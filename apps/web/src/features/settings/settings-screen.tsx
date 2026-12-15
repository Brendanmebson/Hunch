'use client';

import { ChevronRight, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useId, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { useSignOut } from '@/features/app-shell/use-sign-out';
import { getAuthService } from '@/features/auth/get-auth-service';
import { InstallHelp } from '@/features/pwa/install-help';
import { useTourStore } from '@/features/tour/tour-store';
import { queryKeys } from '@/lib/data/queries';
import { ReminderControls } from './reminder-controls';
import { UsernameForm } from './username-form';
import { StickerLanguagePicker } from './sticker-language-picker';
import { useHydratedQuery } from '@/lib/data/use-hydrated-query';

const ACCOUNT_LINKS = [
  { href: '/profile', label: 'Profile', note: 'Picture, club and your character' },
  { href: '/groups', label: 'Groups', note: 'Join, create or leave a group' },
  { href: '/shop', label: 'Coins and Pro', note: 'Your plan, coins and extras' },
] as const;

const HELP_LINKS = [
  { href: '/how-it-works', label: 'How Hunch works', note: 'Picks, points and tables' },
  { href: '/faq', label: 'Questions', note: 'Answers to the common ones' },
  { href: '/terms', label: 'Terms', note: 'The house rules, in full' },
  { href: '/privacy', label: 'Privacy', note: 'What we keep and why' },
] as const;

type LinkItem = { readonly href: string; readonly label: string; readonly note: string };

const Card = ({ title, children }: { readonly title: string; readonly children: ReactNode }) => {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="rounded-xl border border-line bg-surface p-4 sm:p-5">
      <h2 id={headingId} className="mb-2 font-display text-heading font-bold">
        {title}
      </h2>
      {children}
    </section>
  );
};

const LinkList = ({ links }: { readonly links: readonly LinkItem[] }) => (
  <ul className="divide-y divide-line">
    {links.map((link) => (
      <li key={link.href}>
        <Link href={link.href} className="group flex min-h-14 items-center gap-3 py-2">
          <span className="min-w-0 flex-1">
            <span className="block font-semibold group-hover:underline">{link.label}</span>
            <span className="block text-caption text-mute">{link.note}</span>
          </span>
          <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-mute" />
        </Link>
      </li>
    ))}
  </ul>
);

export const SettingsScreen = () => {
  const { data: session } = useHydratedQuery({
    queryKey: queryKeys.session,
    queryFn: () => getAuthService().getSession(),
  });
  const { signOut, hasFailed } = useSignOut();
  const startTour = useTourStore((state) => state.start);

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-8 pb-24 sm:px-6">
      <h1 className="font-hero text-page leading-none font-extrabold tracking-[-0.015em] italic">Settings</h1>
      <div className="mt-6 grid gap-3 lg:grid-cols-2 lg:items-start">
        <div className="grid gap-3">
          <Card title="Get the app">
            <InstallHelp />
          </Card>
          <Card title="Reminders">
            <p className="mb-2 text-small text-mute">Only when you haven’t called a match.</p>
            <ReminderControls />
          </Card>
          <Card title="Stickers">
            <StickerLanguagePicker />
          </Card>
          <Card title="Account">
            {session ? (
              <p className="text-small text-mute">
                Signed in as{' '}
                <span className="font-semibold break-all text-ink">
                  {session.username ? `@${session.username}` : session.displayName}
                </span>
                {session.email ? <span className="break-all"> · {session.email}</span> : null}
              </p>
            ) : null}
            {session?.username ? <UsernameForm current={session.username} /> : null}
            <LinkList links={ACCOUNT_LINKS} />
          </Card>
        </div>
        <div className="grid gap-3">
          <Card title="Help and legal">
            <LinkList links={HELP_LINKS} />
            <Button variant="ghost" className="mt-3 w-full" onClick={startTour}>
              Take the tour again
            </Button>
          </Card>
          <Button variant="ghost" size="lg" onClick={() => void signOut()}>
            <LogOut aria-hidden="true" />
            Sign out
          </Button>
          {hasFailed ? (
            <p role="alert" className="text-small text-danger">
              Couldn’t sign you out. Check your connection and try again.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
};
