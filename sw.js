// Offline-first-ish: network first (so updates land), cache fallback after a short wait.
const CACHE = 'baba-love-worm-v4';
const FILES = [
  './', 'index.html', 'style.css', 'manifest.webmanifest',
  'js/main.js', 'js/config.js', 'js/ai/bot.js', 'js/art/arenas.js', 'js/art/cosmetics.js', 'js/art/food.js', 'js/art/skins.js', 'js/art/util.js',
  'js/core/audio.js', 'js/core/grid.js', 'js/core/input.js', 'js/core/progress.js', 'js/core/save.js', 'js/data/letter.js',
  'js/render/renderer.js', 'js/ui/install.js', 'js/ui/screens.js', 'js/ui/ui.js', 'js/world/world.js', 'js/world/worm.js',
  'assets/photos/baba.jpg', 'assets/photos/betu1.jpg', 'assets/photos/betu2.jpg', 'assets/music/those-eyes.mp3',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-192.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-64.png', 'icons/shot-1.jpg', 'icons/shot-2.jpg',
];
const MP3 = 'assets/music/those-eyes.mp3';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function rangeFromCache(req) {
  const res = await caches.match(MP3, { ignoreSearch: true });
  if (!res) return fetch(req);
  const buf = await res.arrayBuffer(), size = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  const start = m && m[1] ? +m[1] : 0, end = m && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  return new Response(buf.slice(start, end + 1), { status: 206, statusText: 'Partial Content', headers: {
    'Content-Type': 'audio/mpeg', 'Content-Length': String(end - start + 1), 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith(MP3)) { e.respondWith(rangeFromCache(req)); return; }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(req, { cache: 'no-cache' }).then(r => { if (r.ok && r.status === 200) cache.put(req, r.clone()); return r; });
    const cached = await cache.match(req, { ignoreSearch: true });
    if (!cached) return net.catch(() => req.mode === 'navigate' ? cache.match('index.html') : Response.error());
    return Promise.race([net.catch(() => cached), new Promise(r => setTimeout(() => r(cached), 2500))]);
  })());
});
