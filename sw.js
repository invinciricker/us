// Keeps the app on the phone, so it opens fast and without a connection, and updates in one piece.
// VERSION is written by stamp.mjs. A new value is what tells every phone that there is a new version.
const VERSION = '1bcd9382f4';
// This file also runs for phones that have the app on their home screen since it had another address: a small sw.js there loads
// this one. They use the same files and get every new version, in copies of their own.
const HOME = new URL('/us/', location).href, HERE = new URL('./', location).href, NAME = HERE === HOME ? 'us' : 'us-old';
const APP = NAME + '-app-' + VERSION, PICTURES = NAME + '-pictures';
const FILES = ['./', 'app.css', 'manifest.webmanifest', 'fonts/archivo.woff2', 'icons/beads-192.png',
  'js/app.js', 'js/both.js', 'js/claude.js', 'js/config.js', 'js/guide.js', 'js/keys.js', 'js/look.js', 'js/private.js', 'js/quick.js', 'js/scenes.js', 'js/screens.js', 'js/sms.js', 'js/store.js',
  'img/bead-red.webp', 'img/bead-pink.webp', 'img/bead-ink.webp', 'img/bead-blue.webp', 'img/bead-white.webp', 'img/bead-clay.webp', 'img/bead-clayb.webp',
  'img/n-mug.webp', 'img/n-stairs.webp', 'img/n-signpost.webp', 'img/n-coins.webp', 'img/n-diary.webp', 'img/lock.webp'];

addEventListener('install', e => e.waitUntil((async () => {
  const box = await caches.open(APP);
  await box.addAll(FILES.map(f => new Request(new URL(f, HOME), {cache: 'reload'})));
  await skipWaiting();
})()));

// other apps live at the same address, so only this app's own old copies are cleared
addEventListener('activate', e => e.waitUntil((async () => {
  for (const name of await caches.keys()) if ((name.startsWith(NAME + '-app-') && name !== APP) || (HERE !== HOME && name.startsWith('bigbro-'))) await caches.delete(name);
  await clients.claim();
})()));

addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (HERE !== HOME && u.pathname.endsWith('.webmanifest')) return; // the older address has its own
  const at = u.href.startsWith(HERE) ? HOME + u.pathname.slice(new URL(HERE).pathname.length) : u.href;
  e.respondWith(e.request.mode === 'navigate' ? page() : u.pathname.includes('/img/') ? picture(at) : file(at));
});
async function page() { return await (await caches.open(APP)).match(HOME) || fetch(HOME); }
async function file(at) { return await (await caches.open(APP)).match(at) || fetch(at); }
async function picture(at) {
  const hit = await (await caches.open(APP)).match(at) || await (await caches.open(PICTURES)).match(at);
  if (hit) return hit;
  const r = await fetch(at);
  if (r.ok && r.status === 200) (await caches.open(PICTURES)).put(at, r.clone());
  return r;
}
