import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { HunchWordmark } from '@/components/hunch-mark';
import { HERO, NAV_LINKS } from './content';
import { CountryPicker } from './country-picker';

export const SiteHeader = () => (
  <header className="mx-auto flex max-w-[58rem] items-center gap-2 px-4 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-6">
    <Link
      href="/"
      aria-label="Hunch home"
      className="mr-auto inline-flex min-h-11 items-center rounded-md text-[1.375rem] text-ink"
    >
      <HunchWordmark />
    </Link>
    <nav aria-label="Main" className="hidden items-center md:flex lg:gap-1">
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="inline-flex min-h-11 items-center rounded-md px-2 text-small font-medium whitespace-nowrap text-ink transition-colors hover:bg-ink/5 lg:px-3"
        >
          {link.label}
        </Link>
      ))}
    </nav>
    <div className="ml-auto flex items-center gap-1 md:ml-0 lg:ml-6">
      <CountryPicker />
      <Button asChild variant="contrast" size="md">
        <Link href={HERO.ctaHref}>{HERO.cta}</Link>
      </Button>
    </div>
  </header>
);
