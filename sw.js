/* works offline, and when online always asks the site itself, never a kept copy */
const C = "imdaa-v2";
self.addEventListener("install", e => { self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== "GET" || u.origin !== location.origin || u.pathname.indexOf("version.json") >= 0) return;
  const page = q.mode === "navigate";
  const net = page ? fetch(u.origin + u.pathname + u.search, { cache: "reload", credentials: "same-origin" }).then(r => r.redirected ? Response.redirect(r.url, 302) : r) : fetch(q);
  e.respondWith(net.then(r => { if (r.ok) { const k = r.clone(), key = page ? u.origin + u.pathname : q; e.waitUntil(caches.open(C).then(c => c.put(key, k)).catch(() => {})); } return r; })
    .catch(() => caches.match(page ? u.origin + u.pathname : q).then(r => r || Response.error())));
});
