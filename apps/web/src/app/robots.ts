import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

const robots = (): MetadataRoute.Robots => ({
  rules: {
    userAgent: '*',
    allow: ['/', '/how-it-works', '/markets', '/pricing', '/faq', '/privacy', '/terms'],
    disallow: ['/api/', '/auth/'],
  },
  sitemap: `${SITE_URL}/sitemap.xml`,
});

export default robots;
