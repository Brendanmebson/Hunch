/** Where the site lives: used for share links, the sitemap and social preview images. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://hunch.app').replace(/\/$/, '');

/** Shown on the legal pages when set. Left out rather than invented when it isn't. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '';
