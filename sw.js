const V = "yuri-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== V) await caches.delete(k); await clients.claim(); })()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const fijo = /\/(modelo|lib)\//.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(V), r = await c.match(e.request);
    if (r && fijo) return r;
    try { const n = await fetch(e.request); if (n.ok) c.put(e.request, n.clone()); return n; } catch (err) { if (r) return r; throw err; }
  })());
});
