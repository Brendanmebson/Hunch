import type { MetadataRoute } from 'next';
import { theme } from '@hunch/ui-tokens';

/** Lets phones add Hunch to the home screen and open it like an app. */
const manifest = (): MetadataRoute.Manifest => ({
  name: 'Hunch: call every match with your group',
  short_name: 'Hunch',
  start_url: '/today',
  display: 'standalone',
  background_color: theme.canvas,
  theme_color: theme.canvas,
  icons: [
    { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
    { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
  ],
});

export default manifest;
