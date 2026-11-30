/// <reference lib="webworker" />
/**
 * Service worker (ui-ux.md §8, D-024). Hand-written rather than vite-plugin-pwa: TanStack Start
 * prerenders the SPA shell after the client build, so the precache list is computed by
 * scripts/build-sw.ts once the shell exists, then injected here through esbuild `define`.
 *
 * Strategy (app shell):
 * - install: precache the shell ("/") and every built asset into a versioned cache;
 * - navigations: always answer with the cached shell (instant launch, offline included);
 * - same-origin assets: cache first, network fallback;
 * - `/_serverFn/*` and `/api/*`: never cached (left to the network);
 * - updates: a new worker waits until the page asks for SKIP_WAITING ("Nouvelle version" banner).
 */

// Module scope: lets `self` be typed as ServiceWorkerGlobalScope instead of the generic worker scope.
export {}

declare const self: ServiceWorkerGlobalScope
declare const __PRECACHE__: readonly string[]
declare const __VERSION__: string

const CACHE_PREFIX = 'runstat-shell-'
const CACHE_NAME = `${CACHE_PREFIX}${__VERSION__}`
const SHELL_URL = '/'
const NETWORK_ONLY_PREFIXES = ['/_serverFn/', '/api/']

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME)
      // `reload` bypasses the HTTP cache so the precache matches this exact deployment.
      await cache.addAll(__PRECACHE__.map((url) => new Request(url, { cache: 'reload' })))
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      )
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('message', (event) => {
  const type = (event.data as { type?: unknown } | null)?.type
  if (type === 'SKIP_WAITING') void self.skipWaiting()
  if (type === 'GET_VERSION') event.ports[0]?.postMessage({ version: __VERSION__ })
})

async function fromCacheOrNetwork(request: Request, cacheKey: RequestInfo): Promise<Response> {
  // ignoreVary: module scripts are requested in CORS mode (with an Origin header) while the
  // precache requests are not; a `Vary: Origin` response would otherwise never match offline.
  const cached = await caches.match(cacheKey, { cacheName: CACHE_NAME, ignoreVary: true })
  return cached ?? fetch(request)
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (NETWORK_ONLY_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) return

  if (request.mode === 'navigate') {
    event.respondWith(fromCacheOrNetwork(request, SHELL_URL))
    return
  }
  event.respondWith(fromCacheOrNetwork(request, request))
})
