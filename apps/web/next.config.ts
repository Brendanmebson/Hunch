import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@hunch/markets', '@hunch/scoring', '@hunch/supabase', '@hunch/types', '@hunch/ui-tokens'],
  images: { formats: ['image/avif', 'image/webp'] },
};

export default nextConfig;
