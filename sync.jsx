const localOnly = import.meta.env.MODE === "pages";
import { useEffect, useRef, useState } from "react";
const equal = (a, b) =>
  a === b ||
  !!(
    a &&
    b &&
    typeof a === "object" &&
    typeof b === "object" &&
    Array.isArray(a) === Array.isArray(b) &&
    Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every((k) => Object.hasOwn(b, k) && equal(a[k], b[k]))
  );
const storage = "viceAtlas.snapshot.v1";
export function useSync(done, guide, personal, restore) {
  const [status, set] = useState("Conectando…");
  const ref = useRef(),
    timer = useRef(),
    busy = useRef(false);
  ref.current = {
    ...Object.fromEntries([...done].map((k) => ["p:" + k, true])),
    ...Object.fromEntries(Object.entries(guide).map(([k, v]) => ["g:" + k, v])),
    ...Object.fromEntries(personal.pins.map((p) => ["m:" + p.id, p])),
    ...Object.fromEntries(personal.favs.map((k) => ["f:" + k, true])),
    ...(personal.route.length ? { route: personal.route } : {}),
  };
  async function run() {
    if (localOnly) return;
    if (busy.current || document.hidden) return;
    busy.current = true;
    try {
      const res = await fetch("/api/progress", { cache: "no-store" });
      if (!res.ok) throw Error();
      const { version, data } = await res.json();
      const before = JSON.parse(localStorage.getItem(storage) || "{}");
      const now = ref.current;
      const merged = { ...data };
      for (const k of new Set([...Object.keys(before), ...Object.keys(now)])) {
        if (equal(before[k], now[k])) continue;
        if (now[k] === undefined) delete merged[k];
        else if (
          !(k in before) &&
          k.startsWith("g:") &&
          typeof now[k] === "number"
        )
          merged[k] = Math.max(data[k] || 0, now[k]);
        else merged[k] = now[k];
      }
      if (!equal(data, merged)) {
        const r = await fetch("/api/progress", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ version, data: merged }),
        });
        if (r.status === 409) {
          setTimeout(run, 800);
          return;
        }
        if (!r.ok) throw Error();
      }
      if (!equal(now, ref.current)) {
        setTimeout(run, 500);
        return;
      }
      localStorage.setItem(storage, JSON.stringify(merged));
      if (!equal(now, merged)) {
        const keys = Object.keys(merged),
          of = (p) =>
            keys.filter((k) => k.startsWith(p + ":")).map((k) => k.slice(2));
        restore(
          new Set(of("p")),
          Object.fromEntries(of("g").map((k) => [k, merged["g:" + k]])),
          {
            pins: of("m").map((k) => merged["m:" + k]),
            favs: of("f"),
            route: merged.route || [],
          },
        );
      }
      set("Sincronizado");
    } catch {
      set("Guardado local · Reintentar");
    } finally {
      busy.current = false;
    }
  }
  useEffect(() => {
    if (localOnly) return;
    const interval = setInterval(run, 20000);
    document.addEventListener("visibilitychange", run);
    window.addEventListener("online", run);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("online", run);
    };
  }, []);
  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(run, 450);
  }, [done, guide, personal]);
  return [
    localOnly ? "Guardado en este dispositivo" : status,
    localOnly ? null : run,
  ];
}
