import type { MetadataRoute } from 'next';
import { theme } from '@hunch/ui-tokens';

/** Lets phones add Hunch to the home screen and open it like an app. */
const manifest = (): MetadataRoute.Manifest => ({
  id: '/',
  name: 'Hunch: call every match with your group',
  short_name: 'Hunch',
  start_url: '/today',
  display: 'standalone',
  background_color: theme.canvas,
  theme_color: theme.canvas,
  icons: [
    { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  // What a long press on the app's icon offers.
  shortcuts: [
    { name: 'Today’s matches', url: '/today' },
    { name: 'Chat', url: '/chat' },
  ],
});

export default manifest;
