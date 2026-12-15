import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: [
    '@hunch/football-api',
    '@hunch/markets',
    '@hunch/scoring',
    '@hunch/supabase',
    '@hunch/types',
    '@hunch/ui-tokens',
  ],
  // Browsers must always ask for the latest service worker, or an old app lingers.
  headers: async () => [
    { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' }] },
  ],
  images: {
    formats: ['image/avif', 'image/webp'],
    // Crests, league logos and player photos from API-Football and football-data.org.
    remotePatterns: [
      { protocol: 'https', hostname: 'media.api-sports.io', pathname: '/football/**' },
      { protocol: 'https', hostname: 'crests.football-data.org', pathname: '/**' },
    ],
  },
};

export default nextConfig;
