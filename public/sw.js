// Keeps the last version of the app on the phone, so lessons open without a connection.
// Pages: try the network first. Built files have unique names, so the saved copy is always right.
const CACHE = 'rabbit-hole-v1'
const HOME = new URL('./', location.href).href
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  const save = (res) => {
    if (res.ok) {
      const copy = res.clone()
      e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy)))
    }
    return res
  }
  if (url.href.startsWith(HOME + 'assets/')) {
    e.respondWith(caches.match(e.request).then((hit) => hit ?? fetch(e.request).then(save)))
  } else {
    e.respondWith(fetch(e.request).then(save).catch(async () => (await caches.match(e.request)) ?? (await caches.match(HOME)) ?? Response.error()))
  }
})
