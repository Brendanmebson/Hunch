import type { ReactNode } from 'react';
import { MarketingShell } from '@/features/landing/marketing-shell';

type MarketingLayoutProps = { readonly children: ReactNode };

const MarketingLayout = ({ children }: MarketingLayoutProps) => <MarketingShell>{children}</MarketingShell>;

export default MarketingLayout;
