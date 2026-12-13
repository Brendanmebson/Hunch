import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

const PUBLIC_PATHS = ['/', '/how-it-works', '/markets', '/pricing', '/faq', '/privacy', '/terms'] as const;

const sitemap = (): MetadataRoute.Sitemap => PUBLIC_PATHS.map((path) => ({ url: `${SITE_URL}${path}` }));

export default sitemap;
