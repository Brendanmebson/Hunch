import type { ReactNode } from 'react';

type PageHeaderProps = { readonly title: string; readonly children?: ReactNode };

/** The title and short explainer at the top of a tab. */
export const PageHeader = ({ title, children }: PageHeaderProps) => (
  <header className="mb-6">
    <h1 className="font-hero text-page leading-none font-extrabold tracking-[-0.015em] break-words italic">
      {title}
    </h1>
    {children ? <div className="mt-3 max-w-[60ch] text-body text-mute">{children}</div> : null}
  </header>
);
