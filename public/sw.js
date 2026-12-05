// Minimal, safe Service Worker for Confeita PWA installability.
// No blanket fetch handler so navigation redirects (e.g. /entrar -> /painel)
// and Cloudflare Workers deploys never hit Safari/WebKit redirect errors or stale caches.

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
