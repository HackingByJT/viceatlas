import L from "leaflet";
import { useEffect, useRef } from "react";
// One canvas shared by the visible markers, with a stable world grid for grouping.
const Pin = L.CircleMarker.extend({
  _updatePath() {
    const renderer = this._renderer;
    if (!renderer._drawing || this._empty()) return;
    const ctx = renderer._ctx,
      { x, y } = this._point;
    ctx.save();
    ctx.translate(x, y);
    this.paint(ctx);
    ctx.restore();
  },
});
const icons = new Map();
export function usePins(
  map,
  points,
  disabled,
  size,
  cats,
  done,
  tracks,
  select,
) {
  const latest = useRef(select);
  latest.current = select;
  useEffect(() => {
    if (disabled || size === "off") return;
    const m = map.current;
    const canvas = L.canvas({ padding: 0.28, pane: "markerPane" }).addTo(m);
    const group = L.layerGroup().addTo(m);
    const iconScale = { tiny: 0.39, small: 0.56, normal: 0.82 }[size] || 0.56;
    let pending = 0,
      live = true;
    function draw() {
      group.clearLayers();
      const z = m.getZoom(),
        s = 2 ** z,
        b = m.getBounds().pad(0.3),
        buckets = new Map();
      // Vista general: agrupar más para que los marcadores no tapen el agua
      // entre islas y tierra firme.
      const width =
        z === 8
          ? 12
          : z < 1
            ? 46
            : z < 2
              ? 38
              : points.length > 1000
                ? 30
                : 22;
      const scale = iconScale * Math.min(1, 0.64 + z * 0.075);
      for (const p of points) {
        if (
          p.x < b.getWest() ||
          p.x > b.getEast() ||
          -p.y > b.getNorth() ||
          -p.y < b.getSouth()
        )
          continue;
        const id =
          // Las cartas también se agrupan en la vista general; si no,
          // cientos de iconos amarillos tapan la costa y los canales.
          p.k === "card" && points.length < 1000 && z >= 2 && z < 8
            ? p.id
            : Math.floor((p.x * s) / width) +
              "," +
              Math.floor((p.y * s) / width);
        let a = buckets.get(id);
        if (!a) buckets.set(id, (a = []));
        a.push(p);
      }
      for (const a of buckets.values()) {
        const p = a[0],
          count = a.length,
          found = done.has(p.id) || tracks[p.id];
        const pos =
          count === 1
            ? [-p.y, p.x]
            : [
                -a.reduce((t, i) => t + i.y, 0) / count,
                a.reduce((t, i) => t + i.x, 0) / count,
              ];
        const marker = new Pin(pos, {
          renderer: canvas,
          radius: count > 1 ? 13 : 10,
          stroke: false,
          bubblingMouseEvents: false,
        });
        let image;
        if (count === 1 && !found && p.k !== "card") {
          const name = p.model === 23 ? "garage" : p.model ? "vehicle" : p.k;
          if (!icons.has(name)) {
            const img = new Image();
            img.src = import.meta.env.BASE_URL + "icons/" + name + ".svg";
            icons.set(name, img);
          }
          image = icons.get(name);
          if (!image.complete)
            image.addEventListener(
              "load",
              () => {
                if (live && marker._map) marker.redraw();
              },
              { once: true },
            );
        }
        marker.paint = (ctx) => {
          if (count > 1) {
            const r =
              z < 2
                ? Math.max(7.5, iconScale * 12 + 2)
                : Math.max(9, iconScale * 15 + 3);
            ctx.fillStyle = "#201e30";
            ctx.strokeStyle = "#ff70a4";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.textAlign = "center";
            ctx.font = z < 2 ? "bold 10px sans-serif" : "bold 11px sans-serif";
            ctx.fillStyle = "white";
            ctx.fillText(count, 0, z < 2 ? 3.5 : 4, 2 * r - 2);
            return;
          }
          ctx.scale(scale, scale);
          if (p.k === "card") {
            for (const n of [-1, 1]) {
              ctx.save();
              ctx.translate(3 * n, -2 * n);
              ctx.rotate(0.3 * n);
              ctx.fillStyle = n < 0 ? "#ffbd48" : found ? "#50ebaf" : "#ffda72";
              ctx.lineWidth = 2;
              ctx.strokeStyle = "#422a27";
              ctx.beginPath();
              ctx.rect(-7, -9, 14, 18);
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }
          } else {
            ctx.fillStyle =
              found || p.model === 23
                ? "#4ccca0"
                : p.model
                  ? ["mission", "tip"].includes(p.kind)
                    ? "#ffd667"
                    : "#51caf5"
                  : cats[p.k][1];
            ctx.beginPath();
            ctx.arc(0, 0, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#201e30";
            ctx.lineWidth = 2;
            ctx.stroke();
            if (image?.naturalWidth) ctx.drawImage(image, -8, -8, 16, 16);
          }
          if (found) {
            ctx.textAlign = "center";
            ctx.font = "bold 17px sans-serif";
            ctx.fillStyle = "#172333";
            ctx.fillText("✓", 1, 5);
          }
        };
        marker.on(
          "mouseover",
          () =>
            (m.getContainer().title =
              count > 1 ? count + " ubicaciones" : p.title),
        );
        marker.on("mouseout", () => (m.getContainer().title = ""));
        marker.on("click", () => {
          if (count === 1) return latest.current(p);
          if (z < 8) {
            m.setView(pos, Math.min(8, z + 1.5));
            return;
          }
          const list = document.createElement("div");
          list.className = "overlap";
          for (const i of a) {
            const btn = document.createElement("button");
            btn.textContent = i.title;
            btn.onclick = () => {
              m.closePopup();
              latest.current(i);
            };
            list.append(btn);
          }
          L.popup().setLatLng(pos).setContent(list).openOn(m);
        });
        group.addLayer(marker);
      }
    }
    function schedule() {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(draw);
    }
    // Dibujar en el siguiente frame para que el toque responda al instante.
    schedule();
    m.on("moveend", schedule);
    return () => {
      live = false;
      m.off("moveend", schedule);
      cancelAnimationFrame(pending);
      group.remove();
      canvas.remove();
      m.getContainer().title = "";
    };
  }, [points, disabled, size, done, tracks]);
}
