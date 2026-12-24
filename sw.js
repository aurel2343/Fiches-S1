const CACHE = 'fiches-s1-v2';
const ASSETS = [
  'index.html',
  'COMPACT_AA2_V2.html',
  'COMPACT_ENJEUX_V2.html',
  'COMPACT_IAN_V2.html',
  'COMPACT_MATHS_V2.html',
  'COMPACT_MECAFLU_V2.html',
  'COMPACT_OUTILSMATHS_V2.html',
  'COMPACT_SIGNAUX_V2.html',
  'COMPACT_ST3_V2.html',
  'revisions_aa2_complet.html',
  'revisions_enjeux_complet.html',
  'revisions_ian_complet.html',
  'revisions_maths_complet.1.html',
  'revisions_mecaflu_complet.html',
  'revisions_outilsmaths_complet.html',
  'revisions_signaux_complet.html',
  'revisions_st3_complet.html',
  'manifest.webmanifest',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS.map((u) => new Request(new URL(u, self.location.href).href, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let path = url.pathname;
    if (req.mode === 'navigate' && path.endsWith('/')) path += 'index.html';
    const key = new URL(path, url.origin).href;
    const cached = await cache.match(key, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const res = await fetch(req);
      if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    } catch (err) {
      if (req.mode === 'navigate') {
        const fallback = await cache.match(new URL('index.html', self.location.href).href);
        if (fallback) return fallback;
      }
      throw err;
    }
  })());
});
