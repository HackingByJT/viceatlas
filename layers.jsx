import streets from "./streets.json";
import L from "leaflet";
import { useEffect } from "react";
import { network } from "./roads.mjs";
const load = (url) =>
  fetch(import.meta.env.BASE_URL + url + ".json").then((r) => r.json());
let detail, graph;
import { cartography } from "./draw.mjs";
export function useDetail(map, mode, names) {
  useEffect(() => {
    const m = map.current;
    let alive = true,
      grid;
    detail ??= Promise.all([
      load("geometry"),
      streets,
      load("terrain"),
      load("footprints"),
    ]).then(cartography);
    detail
      .then((draw) => {
        if (!alive) return;
        grid = L.gridLayer({
          tileSize: 384,
          minZoom: 0,
          maxZoom: 8,
          zIndex: 8,
          keepBuffer: 1,
          updateWhenIdle: true,
        });
        grid.createTile = ({ x, y, z }) => {
          const canvas = document.createElement("canvas"),
            size = 384,
            ratio = Math.min(2, window.devicePixelRatio || 1);
          canvas.width = canvas.height = Math.round(size * ratio);
          const ctx = canvas.getContext("2d");
          ctx.scale(canvas.width / size, canvas.width / size);
          draw(ctx, x * size, y * size, z, size, mode, names);
          return canvas;
        };
        grid.addTo(m);
      })
      .catch(() => {
        detail = null;
      });
    return () => {
      alive = false;
      grid?.remove();
    };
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
    if (stops.length > 1)
      (graph ??= load("graph").then(network))
        .then((route) => {
          if (!live) return;
          for (let i = 1; i < stops.length; i++) {
            const a = stops[i - 1],
              b = stops[i],
              path = route([a.x, a.y], [b.x, b.y]).map(([x, y]) => [-y, x]);
            if (path.length > 1) {
              line(path);
              line([lat(a), path[0]], true);
              line([path.at(-1), lat(b)], true);
            } else line([lat(a), lat(b)], true);
          }
        })
        .catch(() => {
          if (live) line(stops.map(lat), true);
        });
    return () => {
      live = false;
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
