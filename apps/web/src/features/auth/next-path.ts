export const DEFAULT_SIGNED_IN_PATH = '/today';

const PROBE_ORIGIN = 'https://hunch.invalid';
const AUTH_PATHS = ['/login', '/auth'];

/**
 * Where to go after signing in. The value is parsed the way a browser would,
 * so tricks like "//evil.example" or "/\t/evil.example" (the URL parser strips
 * tabs and newlines) can't send people to another site.
 */
export const safeNextPath = (next: string | null | undefined): string => {
  if (!next?.startsWith('/')) return DEFAULT_SIGNED_IN_PATH;
  let url: URL;
  try {
    url = new URL(next, PROBE_ORIGIN);
  } catch {
    return DEFAULT_SIGNED_IN_PATH;
  }
  if (url.origin !== PROBE_ORIGIN) return DEFAULT_SIGNED_IN_PATH;
  if (AUTH_PATHS.some((path) => url.pathname === path || url.pathname.startsWith(`${path}/`))) {
    return DEFAULT_SIGNED_IN_PATH;
  }
  return `${url.pathname}${url.search}${url.hash}`;
};
