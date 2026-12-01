import Link from 'next/link';
import { HunchWordmark } from '@/components/hunch-mark';
import { FOOTER_COLUMNS, FOOTER_NOTE, FOOTER_TRADEMARKS } from './content';

export const SiteFooter = () => (
  <footer className="border-t border-line px-4 pt-12 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-6">
    <div className="mx-auto grid max-w-[64rem] gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
      <div>
        <HunchWordmark className="text-heading text-ink" />
        <p className="mt-3 max-w-[22rem] text-small text-mute">{FOOTER_NOTE}</p>
      </div>
      {FOOTER_COLUMNS.map((column) => (
        <nav key={column.title} aria-label={column.title}>
          <h2 className="text-micro font-semibold tracking-wide text-mute uppercase">{column.title}</h2>
          <ul className="mt-2">
            {column.links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-10 items-center text-small font-medium text-ink hover:underline hover:underline-offset-4"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </div>
    <div className="mx-auto mt-10 flex max-w-[64rem] flex-wrap justify-between gap-x-6 gap-y-1 border-t border-line pt-6 text-caption text-mute">
      <p>© {new Date().getFullYear()} Hunch</p>
      <p>{FOOTER_TRADEMARKS}</p>
    </div>
  </footer>
);
