import { createHash } from 'node:crypto'
import { readdir, readFile, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'

const dist = path.resolve('dist')

async function walk(dir) {
  const names = await readdir(dir)
  const files = []
  for (const name of names) {
    const full = path.join(dir, name)
    const info = await stat(full)
    if (info.isDirectory()) files.push(...(await walk(full)))
    else files.push(full)
  }
  return files
}

const files = (await walk(dist)).filter((file) => {
  const base = path.basename(file)
  return base !== 'sw.js' && !base.startsWith('_') && !base.startsWith('.')
})

const hash = createHash('sha256')
const urls = []
for (const file of files.sort()) {
  const rel = `./${path.relative(dist, file).split(path.sep).join('/')}`
  urls.push(rel)
  hash.update(rel)
  hash.update(await readFile(file))
}
if (!urls.includes('./index.html')) urls.unshift('./index.html')
if (!urls.includes('./')) urls.unshift('./')

const version = hash.digest('hex').slice(0, 12)
const source = `/* Kurzweil Singularity service worker ${version} */
const CACHE = 'kurzweil-singularity-${version}'
const PRECACHE = ${JSON.stringify(urls, null, 2)}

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
`

await writeFile(path.join(dist, 'sw.js'), source)
console.log(`Wrote sw.js ${version} with ${urls.length} precached URLs.`)
