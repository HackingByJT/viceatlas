const version = "viceatlas-static-__HASH__";
const essential = __FILES__;
const root = self.registration.scope;
self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(version).then((c) => c.addAll(essential))),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith("viceatlas-static-") && k !== version)
          await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const r = event.request;
  if (r.method !== "GET" || !r.url.startsWith(root)) return;
  const path = r.url.slice(root.length).split("?")[0];
  if (path.startsWith("api/") || path === "local-catalog") return;
  event.respondWith(
    (async () => {
      const c = await caches.open(version);
      const key = r.mode === "navigate" ? root + "index.html" : r;
      const hit = await c.match(key);
      if (hit) return hit;
      const res = await fetch(r);
      if (
        res.ok &&
        res.type === "basic" &&
        /^(base|icons|fauna|assets)\//.test(path)
      ) {
        try {
          await c.put(r, res.clone());
        } catch {}
      }
      return res;
    })(),
  );
});
