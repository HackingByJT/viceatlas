import streets from "./streets.json";
import L from "leaflet";
import { useEffect } from "react";

const load = (url) =>
  fetch(import.meta.env.BASE_URL + url + ".json").then((r) => r.json());
let detail,
  router,
  request = 0;
import { cartography } from "./draw.mjs";
let worker,
  seq = 0;
const pending = new Map();
function fallback(task) {
  const { x, y, z, mode, names, canvas, done } = task;
  detail ??= Promise.all([
    load("geometry"),
    streets,
    load("terrain"),
    load("footprints"),
  ]).then(cartography);
  detail
    .then((draw) => {
      if (!task.live) return;
      const ctx = canvas.getContext("2d");
      ctx.scale(canvas.width / 384, canvas.width / 384);
      draw(ctx, x * 384, y * 384, z, 384, mode, names);
      done(null, canvas);
    })
    .catch((e) => {
      detail = null;
      done(e, canvas);
    });
}
function failed() {
  worker?.terminate();
  worker = false;
  for (const task of pending.values()) fallback(task);
  pending.clear();
}
function init() {
  if (worker !== undefined) return;
  try {
    if (!window.OffscreenCanvas) return failed();
    worker = new Worker(new URL("./tiles.worker.mjs", import.meta.url), {
      type: "module",
    });
    worker.onerror = failed;
    worker.onmessage = ({ data }) => {
      if (data.error) return failed();
      const task = pending.get(data.id);
      pending.delete(data.id);
      if (task?.live) {
        const sink = task.canvas.getContext("bitmaprenderer");
        if (sink) sink.transferFromImageBitmap(data.image);
        else task.canvas.getContext("2d").drawImage(data.image, 0, 0);
        task.done(null, task.canvas);
      }
      data.image.close();
    };
    worker.postMessage({
      base: new URL(import.meta.env.BASE_URL, location.href).href,
    });
  } catch {
    failed();
  }
}
export function useDetail(map, mode, names) {
  useEffect(() => {
    const m = map.current;
    const grid = L.gridLayer({
      tileSize: 384,
      // El vector es transparente (calles, edificios y nombres sobre la
      // imagen única), así que entra ya en zoom 3: sin él los edificios
      // se ven pálidos y sin nombres de calle al acercar.
      minZoom: 3,
      maxZoom: 8,
      // Sobre la imagen única (overlayPane): en tilePane el detalle
      // quedaba tapado por la imagen y no se veían edificios ni calles.
      pane: "overlayPane",
      zIndex: 8,
      keepBuffer: 1,
      updateWhenIdle: true,
      updateWhenZooming: false,
    });
    grid.createTile = ({ x, y, z }, done) => {
      init();
      const canvas = document.createElement("canvas");
      const w = Math.round(384 * Math.min(2, devicePixelRatio || 1));
      canvas.width = canvas.height = w;
      const id = ++seq;
      const task = (canvas.task = {
        id,
        x,
        y,
        z,
        mode,
        names,
        done,
        canvas,
        live: true,
      });
      if (worker) {
        pending.set(id, task);
        worker.postMessage({ id, x, y, z, w, mode, names });
      } else requestAnimationFrame(() => fallback(task));
      return canvas;
    };
    grid.on("tileunload", ({ tile }) => {
      if (!tile.task) return;
      tile.task.live = false;
      if (pending.delete(tile.task.id) && worker)
        worker.postMessage({ cancel: tile.task.id });
    });
    grid.addTo(m);
    return () => grid.remove();
  }, [mode, names]);
}
export function usePlan(map, stops, pins, favs, select, edit, placing, place) {
  useEffect(() => {
    const m = map.current,
      layer = L.layerGroup().addTo(m);
    let live = true;
    const lat = (p) => [-p.y, p.x];
    function marker(p, text, cls) {
      const el = document.createElement("span");
      el.textContent = text;
      L.marker(lat(p), {
        title: p.title,
        zIndexOffset: 1000,
        icon: L.divIcon({
          className: "way " + cls,
          html: el,
          iconSize: [25, 25],
        }),
      })
        .on("click", () => (p.personal ? edit(p) : select(p)))
        .addTo(layer);
    }
    for (const p of favs) marker(p, "★", "star");
    for (const p of pins) marker(p, "◆", "mine");
    stops.forEach((p, i) => marker(p, i + 1, "stop"));
    const line = (pts, dashed) =>
      L.polyline(pts, {
        interactive: false,
        color: dashed ? "#bf3678" : "#3561fd",
        weight: 4,
        dashArray: dashed ? "6 6" : null,
      }).addTo(layer);
    let detach = () => {};
    if (stops.length > 1) {
      const id = ++request;
      const fallback = () => {
        if (live) line(stops.map(lat), true);
      };
      try {
        const w = (router ??= new Worker(
          new URL("./routes.worker.mjs", import.meta.url),
          { type: "module" },
        ));
        function result({ data }) {
          if (data.id !== id || !live) return;
          if (!data.paths) return fallback();
          data.paths.forEach((path, i) => {
            const a = stops[i],
              b = stops[i + 1];
            if (path.length > 1) {
              line(path);
              line([lat(a), path[0]], true);
              line([path.at(-1), lat(b)], true);
            } else line([lat(a), lat(b)], true);
          });
        }
        function error() {
          w.terminate();
          router = null;
          fallback();
        }
        w.addEventListener("message", result);
        w.addEventListener("error", error);
        detach = () => {
          w.removeEventListener("message", result);
          w.removeEventListener("error", error);
        };
        w.postMessage({
          base: new URL(import.meta.env.BASE_URL, location.href).href,
          id,
          stops: stops.map((p) => [p.x, p.y]),
        });
      } catch {
        fallback();
      }
    }
    return () => {
      live = false;
      detach();
      layer.remove();
    };
  }, [stops, pins, favs]);
  useEffect(() => {
    if (!placing) return;
    const m = map.current;
    const click = (e) => place(e.latlng);
    m.on("click", click);
    return () => m.off("click", click);
  }, [placing, place]);
}
