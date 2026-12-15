import { vault, keyName } from "./cloud.mjs";
const pages = import.meta.env.MODE === "pages";
const secret = localStorage.getItem(keyName);
const localOnly = pages && !secret;
const cloud = pages && secret ? vault(secret) : null;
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
      const store = await cloud;
      const res = store
        ? await store.read()
        : await fetch("/api/progress", { cache: "no-store" }).then((r) => {
            if (!r.ok) throw Error();
            return r.json();
          });
      if (!res || secret !== localStorage.getItem(keyName)) return;
      const { version, data } = res;
      const before = JSON.parse(localStorage.getItem(storage) || "{}");
      const now = ref.current;
      const merged = { ...data };
      for (const k of new Set([...Object.keys(before), ...Object.keys(now)])) {
        if (equal(before[k], now[k])) continue;
        if (now[k] === undefined) delete merged[k];
        else if (!(k in before) && k === "route")
          merged[k] = [...new Set([...(data[k] || []), ...now[k]])];
        else if (!(k in before) && typeof now[k] === "boolean")
          merged[k] = !!(data[k] || now[k]);
        else if (
          !(k in before) &&
          k.startsWith("g:") &&
          typeof now[k] === "number"
        )
          merged[k] = Math.max(data[k] || 0, now[k]);
        else merged[k] = now[k];
      }
      if (!equal(data, merged)) {
        if (store) {
          if (!(await store.write(version, merged))) {
            setTimeout(run, 800);
            return;
          }
        } else {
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
      }
      if (!equal(now, ref.current)) {
        localStorage.setItem(storage, JSON.stringify(now));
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
      set("Sincronizado · " + new Date().toLocaleTimeString("es"));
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
