import React, { useEffect, useRef } from "react";
const key = "viceatlas.history.v1";
function read() {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}
export function useBackups(done, tracks, personal) {
  const prior = useRef();
  useEffect(() => {
    const last = prior.current;
    prior.current = { points: [...done], guide: tracks, personal };
    if (
      !last ||
      !(
        last.points.length ||
        Object.keys(last.guide).length ||
        last.personal.favs.length ||
        last.personal.pins.length ||
        last.personal.route.length
      )
    )
      return;
    const copies = read();
    const now = Date.now();
    const cleared =
      done.size < last.points.length ||
      personal.route.length < last.personal.route.length ||
      personal.pins.length < last.personal.pins.length;
    if (!cleared && copies.length && now - copies[0].time < 3600000) return;
    const list = [{ time: now, data: last }, ...copies.slice(0, 3)];
    while (list.length) {
      try {
        localStorage.setItem(key, JSON.stringify(list));
        return;
      } catch {
        list.pop();
      }
    }
  }, [done, tracks, personal]);
}
export default function Backups({ restore }) {
  const copies = read();
  return (
    <details>
      <summary>Copias locales · {copies.length}</summary>
      <p>
        Hasta cuatro estados anteriores en este navegador. Restaurar reemplaza
        el progreso, las guías, los pines, la ruta y los favoritos. Si activaste
        la sincronización, el cambio se propagará.
      </p>
      {copies.map(({ time, data }) => (
        <button
          key={time}
          onClick={() => {
            if (confirm("¿Reemplazar el progreso actual por esta copia?"))
              restore(new Set(data.points), data.guide, data.personal);
          }}
        >
          <span>{new Date(time).toLocaleString("es")}</span>
          <small>{data.points.length} puntos</small>
        </button>
      ))}
    </details>
  );
}
