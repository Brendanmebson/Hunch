import type { ReactNode } from 'react';
import { SharePageButton } from '@/features/share/share-page-button';

type PageHeaderProps = { readonly title: string; readonly children?: ReactNode };

/** The title and short explainer at the top of a tab, with a Share button on pages that have a public link. */
export const PageHeader = ({ title, children }: PageHeaderProps) => (
  <header className="mb-6">
    <div className="flex items-start justify-between gap-3">
      <h1 className="font-hero text-page leading-none font-extrabold tracking-[-0.015em] break-words italic">
        {title}
      </h1>
      <SharePageButton />
    </div>
    {children ? <div className="mt-3 max-w-[60ch] text-body text-mute">{children}</div> : null}
  </header>
);
