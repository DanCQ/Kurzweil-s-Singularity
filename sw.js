/* Kurzweil Singularity service worker b81ad4ebbb81 */
const CACHE = 'kurzweil-singularity-b81ad4ebbb81'
const PRECACHE = [
  "./",
  "./assets/ibm-plex-mono-latin-400-normal-CvHOgSBP.woff",
  "./assets/ibm-plex-mono-latin-400-normal-DMJ8VG8y.woff2",
  "./assets/ibm-plex-mono-latin-500-normal-CB9ihrfo.woff",
  "./assets/ibm-plex-mono-latin-500-normal-DSY6xOcd.woff2",
  "./assets/index-CNm4H6G5.css",
  "./assets/index-CfatrOTf.js",
  "./assets/source-sans-3-latin-400-normal-DQi5PRDE.woff2",
  "./assets/source-sans-3-latin-400-normal-RR2C27NP.woff",
  "./assets/source-sans-3-latin-600-normal-Ck0n4g8U.woff",
  "./assets/source-sans-3-latin-600-normal-DeckBYAU.woff2",
  "./assets/source-sans-3-latin-700-normal-B-h9tW5h.woff",
  "./assets/source-sans-3-latin-700-normal-CkzU-mV9.woff2",
  "./assets/syne-latin-600-normal-BiwQbQXw.woff2",
  "./assets/syne-latin-600-normal-dRu9QuIh.woff",
  "./assets/syne-latin-700-normal-AF3Rs61n.woff2",
  "./assets/syne-latin-700-normal-Cd-_iCn5.woff",
  "./assets/syne-latin-800-normal-BuJcbPcX.woff",
  "./assets/syne-latin-800-normal-EehdNYzx.woff2",
  "./data/predictions.json",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png",
  "./index.html",
  "./manifest.json"
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  const isData = url.pathname.endsWith('/data/predictions.json')
  if (request.mode === 'navigate' || isData) {
    event.respondWith(networkFirst(request))
    return
  }
  event.respondWith(cacheFirst(request))
})

const matchOptions = { ignoreVary: true, ignoreSearch: true }

async function cacheFirst(request) {
  const cache = await caches.open(CACHE)
  const hit = await cache.match(request, matchOptions)
  if (hit) return hit
  const fresh = await fetch(request)
  if (fresh.ok) await cache.put(request, fresh.clone())
  return fresh
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE)
  try {
    const fresh = await fetch(request)
    if (fresh.ok) await cache.put(request, fresh.clone())
    return fresh
  } catch {
    const hit =
      (await cache.match(request, matchOptions)) ||
      (await cache.match('./index.html', matchOptions)) ||
      (await cache.match('./', matchOptions))
    if (hit) return hit
    return new Response('Offline, and this page is not cached yet.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }
}
