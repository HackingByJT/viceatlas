import { classify, supplement, natives } from "./taxonomy.mjs";
const cacheName = "viceatlas-catalog-v12" + import.meta.env.BASE_URL,
  path = import.meta.env.BASE_URL + "local-catalog";
export async function current(seed, cats) {
  try {
    const store = await caches.open(cacheName);
    const cached = await store.match(path);
    const previous = cached ? await cached.json() : null;
    const source = previous?.items || seed;
    async function update() {
      if (Date.now() - Number(localStorage.getItem(cacheName) || 0) < 86400000)
        return;
      const get = async (url) => {
        const r = await fetch(url, {
          credentials: "omit",
          signal: AbortSignal.timeout(20000),
        });
        if (!r.ok) throw Error();
        return r.json();
      };
      const url = "https://gta6.fbritoferreira.com/data/";
      const [raw, l] = await Promise.all([
        get(url + "locations.json"),
        get(url + "l10n-es.json"),
      ]);
      if (!Array.isArray(raw) || raw.length < 6000 || !l.items) throw Error();
      const ids = new Map(source.map((i) => [i.id, i]));
      for (const p of raw) {
        if (p.id === "safehouse-007" || p.kind === "weapon") continue;
        const k = classify(p),
          id = p.id;
        if (
          !Object.hasOwn(cats, k) ||
          typeof id !== "string" ||
          !/^[\w-]+$/.test(id) ||
          !Number.isFinite(p.x) ||
          !Number.isFinite(p.y) ||
          p.x < 176 ||
          p.x > 667 ||
          p.y < 200 ||
          p.y > 775
        )
          continue;
        const old = ids.get(id),
          loc = l.items[id] || {};
        // El nombre local en español manda en las efigies del mono
        // zorrillo: la fuente las llama «Efigie del Skunk Ape» y así no
        // salían buscando «mono zorrillo».
        const title =
          (old?.k === "desaparecidos" && old.title) ||
          (old?.title?.includes("mono zorrillo") && old.title) ||
          loc.n ||
          l.names?.[p.name] ||
          old?.title ||
          l.types?.[p.type] ||
          cats[k][0];
        if (typeof title !== "string") continue;
        ids.set(id, {
          ...old,
          id,
          k: old?.k === "desaparecidos" ? "desaparecidos" : k,
          x: p.x,
          y: p.y,
          title,
          zone: old?.zone || "Leonida",
          // La pista local (hintLocal) manda: la fuente la trae vacía o en
          // inglés y pisaría el relleno en español de la v1.1.
          hint: old?.hintLocal ? old.hint : loc.d || old?.hint || "",
          hintLocal: old?.hintLocal,
          photo: /^screenshots\/[\w.-]+$/.test(p.screenshot)
            ? p.screenshot
            : old?.photo,
        });
      }
      const batches = await Promise.allSettled(
        Object.keys(natives).map(async (file) =>
          supplement(
            file,
            await get(
              "https://jeanropke.github.io/GTAVIMap/data/gtavi/" +
                file +
                ".json",
            ),
          ),
        ),
      );
      for (const batch of batches)
        if (batch.status === "fulfilled")
          for (const p of batch.value)
            if (Object.hasOwn(cats, p.k)) ids.set(p.id, p);
      await store.put(path, Response.json({ items: [...ids.values()] }));
      localStorage.setItem(cacheName, String(Date.now()));
    }
    const schedule = () => update().catch(() => {});
    setTimeout(schedule, 2000);
    setInterval(schedule, 3600000);
    return source;
  } catch {
    return seed;
  }
}
