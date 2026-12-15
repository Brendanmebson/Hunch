import Link from 'next/link';
import { cn } from '@/lib/cn';

const OPTIONS = [
  { key: 'groups', href: '/chat', label: 'Group chat' },
  { key: 'friends', href: '/chat/friends', label: 'Friends' },
] as const;

/** On phones, moves between group chat and direct messages. A laptop has the sidebar. */
export const ChatSwitch = ({ current }: { readonly current: (typeof OPTIONS)[number]['key'] }) => (
  <nav aria-label="Chat type" className="mb-4 flex gap-2 lg:hidden">
    {OPTIONS.map((option) => (
      <Link
        key={option.key}
        href={option.href}
        aria-current={option.key === current ? 'page' : undefined}
        className={cn(
          'inline-flex min-h-11 items-center rounded-full border px-4 text-small font-semibold',
          option.key === current ? 'border-contrast bg-contrast text-contrast-ink' : 'border-line bg-surface',
        )}
      >
        {option.label}
      </Link>
    ))}
  </nav>
);
