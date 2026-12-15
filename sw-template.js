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
        /^(base|icons|fauna|assets)\//.test(path) || /\.(json|webp)$/.test(path)
      ) {
        try {
          await c.put(r, res.clone());
        } catch {}
      }
      return res;
    })(),
  );
});
const all = __ALL__;
self.addEventListener("message", (e) => {
  if (e.data === "activate") return e.waitUntil(self.skipWaiting());
  if (!["download", "status"].includes(e.data)) return;
  const send = (download, finished = true) =>
    e.source?.postMessage({ download, finished });
  e.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      const have = new Set((await cache.keys()).map((r) => r.url));
      const missing = all.filter((k) => !have.has(root + k));
      if (e.data === "status" || !missing.length) {
        if (!missing.length)
          send("Mapa guardado · " + all.length + " archivos");
        else
          send(
            "Guardados " + (all.length - missing.length) + " de " + all.length,
          );
        return;
      }
      let total = all.length - missing.length;
      async function next() {
        while (missing.length) {
          const file = missing.pop();
          try {
            await cache.add(file);
            total++;
            if (total % 10 === 0) send(total + " / " + all.length, false);
          } catch {}
        }
      }
      await Promise.all(Array.from({ length: 6 }, next));
      send(
        total === all.length
          ? "Mapa guardado · " + total + " archivos"
          : "Guardados " +
              total +
              " de " +
              all.length +
              ". Pulsa descargar para reanudar.",
      );
    })().catch(() =>
      send("No se pudo guardar. Comprueba el espacio disponible."),
    ),
  );
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients
      .matchAll({ type: "window" })
      .then((w) => w[0]?.focus() || self.clients.openWindow(root)),
  );
});
