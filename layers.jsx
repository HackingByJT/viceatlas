import L from "leaflet";
import { useEffect } from "react";
import { network } from "./roads.mjs";
const load = (url) => fetch("/" + url + ".json").then((r) => r.json());
let detail, graph;
export function useDetail(map, mode, names) {
  useEffect(() => {
    const m = map.current,
      layer = L.layerGroup().addTo(m);
    let alive = true,
      loaded = false;
    async function draw() {
      if (m.getZoom() < 4) {
        layer.clearLayers();
        loaded = false;
        return;
      }
      if (loaded) return;
      loaded = true;
      const [geometry, streets] = await (detail ??= Promise.all([
        load("geometry"),
        load("streets"),
      ]));
      if (!alive || !loaded) return;
      const grid = L.gridLayer({
        tileSize: 512,
        minZoom: 4,
        maxZoom: 7,
        zIndex: 6,
      });
      const features = geometry.map(([kind, line]) => {
        const xs = line.map((p) => p[0]),
          ys = line.map((p) => p[1]);
        return [
          kind,
          line,
          Math.min(...xs),
          Math.min(...ys),
          Math.max(...xs),
          Math.max(...ys),
        ];
      });
      grid.createTile = ({ x, y, z }) => {
        const canvas = document.createElement("canvas"),
          size = 512,
          dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = canvas.height = size * dpr;
        const ctx = canvas.getContext("2d"),
          s = 2 ** z,
          X = x * size,
          Y = y * size,
          night = mode === "night";
        ctx.scale(dpr, dpr);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const visible = features.filter(
          ([, l, a, b, c, d]) =>
            !(
              a * s > X + size + 40 ||
              b * s > Y + size + 40 ||
              c * s < X - 40 ||
              d * s < Y - 40
            ),
        );
        for (let pass = 0; pass < 2; pass++)
          for (const [k, line] of visible) {
            const house = k === "building";
            if (house && !pass) continue;
            ctx.beginPath();
            for (const [u, v] of line) ctx.lineTo(u * s - X, v * s - Y);
            if (house) {
              ctx.closePath();
              ctx.fillStyle = night ? "#465875" : "#b6aaca";
              ctx.fill();
              ctx.lineWidth = 1;
              ctx.strokeStyle = night ? "#92a7c8" : "#716887";
            } else {
              ctx.lineWidth =
                Math.max(
                  1,
                  s *
                    ({ minor: 0.105, street: 0.18, main: 0.26, highway: 0.34 }[
                      k
                    ] || 0.15),
                ) + (pass ? 0 : 2);
              ctx.strokeStyle = pass
                ? k === "highway"
                  ? "#f7c972"
                  : night
                    ? "#566783"
                    : "#fff"
                : night
                  ? "#192335"
                  : "#b2a9bf";
            }
            ctx.stroke();
          }
        if (names && z >= 5) {
          ctx.font = "bold 13px sans-serif";
          ctx.textAlign = "center";
          ctx.lineWidth = 4;
          ctx.strokeStyle = night ? "#141a28" : "white";
          ctx.fillStyle = night ? "#fff" : "#3a3153";
          for (const [name, [u, v, dx, dy]] of Object.entries(streets)) {
            const px = u * s - X,
              py = v * s - Y;
            if (px < -120 || px > 632 || py < -120 || py > 632) continue;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(Math.atan(dy / (dx || 0.001)));
            ctx.strokeText(name, 0, 4);
            ctx.fillText(name, 0, 4);
            ctx.restore();
          }
        }
        return canvas;
      };
      grid.addTo(layer);
    }
    const safe = () =>
      draw().catch(() => {
        loaded = false;
        detail = null;
      });
    m.on("zoomend", safe);
    safe();
    return () => {
      alive = false;
      m.off("zoomend", safe);
      layer.remove();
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
