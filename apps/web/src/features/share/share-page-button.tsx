'use client';

import { Share2 } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { whatsAppShareUrl } from '@/features/groups/invite';
import { PUBLIC_PAGES, slugForPath } from './public-pages';
import { pageLink } from './share-links';

type SharePageButtonProps = {
  /** Share this exact link and message instead of the current app page. */
  readonly override?: { readonly link: (origin: string) => string; readonly message: string };
};

const openWhatsApp = (text: string) => window.open(whatsAppShareUrl(text), '_blank', 'noopener');

/** Sends the current page's public link over WhatsApp. Renders nothing on pages that aren't shareable. */
export const SharePageButton = ({ override }: SharePageButtonProps) => {
  const slug = slugForPath(usePathname());
  if (!override && !slug) return null;
  const share = () => {
    if (override) return openWhatsApp(`${override.message} ${override.link(window.location.origin)}`);
    if (slug) openWhatsApp(`${PUBLIC_PAGES[slug].message} ${pageLink(window.location.origin, slug)}`);
  };
  return (
    <Button type="button" variant="ghost" size="sm" onClick={share} className="shrink-0">
      <Share2 aria-hidden="true" />
      Share
    </Button>
  );
};
