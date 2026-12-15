// Hunch's service worker. It keeps the app's files on the phone and shows a page when there's no
// signal. Pages and data always come from the network, so nothing personal or out of date is kept.
const CACHE = 'hunch-v1';
const OFFLINE_PAGE = '/offline.html';

/** Built files have their contents in their names, so a saved copy is never wrong. */
const isBuilt = (path) => path.startsWith('/_next/static/');
/** Pictures that rarely change: show the saved one and fetch a fresh one behind it. */
const isPicture = (path) =>
  /^\/(icons|crests|leagues|avatars|landing)\/.+\.(png|jpe?g|svg|webp|avif)$/.test(path);

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll([OFFLINE_PAGE, '/icons/icon-192.png'])));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

const save = async (request, response) => {
  if (response.ok) await (await caches.open(CACHE)).put(request, response.clone());
  return response;
};

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_PAGE)));
    return;
  }
  if (isBuilt(url.pathname)) {
    event.respondWith(
      caches
        .match(request)
        .then((saved) => saved ?? fetch(request).then((response) => save(request, response))),
    );
    return;
  }
  if (isPicture(url.pathname)) {
    const fresh = fetch(request).then((response) => save(request, response));
    event.waitUntil(fresh.catch(() => undefined));
    event.respondWith(caches.match(request).then((saved) => saved ?? fresh));
  }
});

// Reminders sent by the send-reminders job.
self.addEventListener('push', (event) => {
  const { title = 'Hunch', body = '', url = '/today' } = event.data?.json() ?? {};
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/icons/icon-192.png',
      data: { url },
      // A newer reminder replaces the last one instead of piling up.
      tag: 'hunch-reminder',
      renotify: true,
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  // Only ever a page of this app, whatever the message says.
  const target = new URL(event.notification.data?.url ?? '/today', self.location.origin);
  const url = target.origin === self.location.origin ? target.href : self.location.origin;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (windows) => {
      const [open] = windows;
      if (!open) return self.clients.openWindow(url);
      await open.focus();
      return open.navigate(url).catch(() => self.clients.openWindow(url));
    }),
  );
});
