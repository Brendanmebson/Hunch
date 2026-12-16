import type { Metadata, Viewport } from 'next';
import { Barlow, Barlow_Condensed, Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { theme } from '@hunch/ui-tokens';
import { PwaSetup } from '@/features/pwa/pwa-setup';
import { SPLASH_BOOT_SCRIPT, SplashScreen } from '@/features/pwa/splash-screen';
import { cardImagePath } from '@/features/share/share-links';
import { SITE_URL } from '@/lib/site';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-barlow-condensed',
  display: 'swap',
});
const barlow = Barlow({
  subsets: ['latin'],
  weight: ['700', '800'],
  style: ['italic'],
  variable: '--font-barlow',
  display: 'swap',
});

const DEFAULT_CARD = cardImagePath({
  headline: 'Call every match with your group',
  sub: 'No odds. No stakes. Just bragging rights.',
  badge: '',
  kind: 'default',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Hunch: call every match with your group', template: '%s · Hunch' },
  description:
    'A football prediction game for friend groups. Pick any market on any match, see what your group thinks, and climb the table. No odds, no stakes.',
  applicationName: 'Hunch',
  appleWebApp: { capable: true, title: 'Hunch', statusBarStyle: 'default' },
  openGraph: { type: 'website', siteName: 'Hunch', images: [DEFAULT_CARD] },
  twitter: { card: 'summary_large_image', images: [DEFAULT_CARD] },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: theme.canvas,
  colorScheme: 'light',
};

type RootLayoutProps = { readonly children: ReactNode };

const RootLayout = ({ children }: RootLayoutProps) => (
  <html lang="en" suppressHydrationWarning className={`${inter.variable} ${barlowCondensed.variable} ${barlow.variable}`}>
    <body>
      <script dangerouslySetInnerHTML={{ __html: SPLASH_BOOT_SCRIPT }} />
      <SplashScreen />
      {children}
      <PwaSetup />
    </body>
  </html>
);

export default RootLayout;
