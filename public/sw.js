/// <reference lib="webworker" />

const CACHE_VERSION = 'v1'
const CACHE_NAME = `baking-workbench-${CACHE_VERSION}`
const BASE_PATH = '/baking-workbench/'

// App shell - core files needed for offline use
const APP_SHELL = [
  BASE_PATH,
  `${BASE_PATH}index.html`,
  `${BASE_PATH}manifest.webmanifest`,
  `${BASE_PATH}favicon.svg`,
  `${BASE_PATH}icons/icon-192.png`,
  `${BASE_PATH}icons/icon-512.png`,
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event

  // Only handle GET requests
  if (request.method !== 'GET') return

  const url = new URL(request.url)

  // Only handle same-origin requests
  if (url.origin !== self.location.origin) return

  // Skip non-http(s) requests
  if (!url.protocol.startsWith('http')) return

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        // Return cached and update in background (stale-while-revalidate)
        fetch(request)
          .then((response) => {
            if (response && response.status === 200) {
              const clone = response.clone()
              caches.open(CACHE_NAME).then((cache) => cache.put(request, clone))
            }
          })
          .catch(() => {})
        return cached
      }

      // Not in cache - fetch from network
      return fetch(request)
        .then((response) => {
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response
          }
          const clone = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone))
          return response
        })
        .catch(() => {
          // Offline fallback - serve index.html for navigation requests
          if (request.mode === 'navigate') {
            return caches.match(`${BASE_PATH}index.html`)
          }
        })
    }),
  )
})
