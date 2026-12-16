/** Where the site lives: used for share links, the sitemap and social preview images. */
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const guessedUrl = vercelHost ? `https://${vercelHost}` : 'https://hunch.app';

/** Set NEXT_PUBLIC_SITE_URL to the real public address. Without it, a Vercel deploy uses its own address. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? guessedUrl).replace(/\/$/, '');

/** Shown on the legal pages when set. Left out rather than invented when it isn't. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '';
