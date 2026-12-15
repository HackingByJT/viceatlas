const day = {
  // Agua alineada con las teselas base para que no haya salto al acercar.
  water: "#015a90",
  shallow: "#0d6e9e",
  land: "#bfd985",
  sand: "#f8df9b",
  park: "#94be76",
  urban: "#dfded7",
  paved: "#c2c5c6",
  edge: "#b1ab9e",
  street: "#fffff9",
  highway: "#ffd477",
  building: "#7f8ea2",
  outline: "#465568",
  light: "#e2ebf3",
  shade: "#31425966",
};
const night = {
  water: "#09182c",
  shallow: "#102a45",
  land: "#243f3e",
  sand: "#615540",
  park: "#1e493c",
  urban: "#222e42",
  paved: "#37475d",
  edge: "#16202a",
  street: "#627690",
  highway: "#efbd69",
  building: "#7897af",
  outline: "#111a2b",
  light: "#b5dbed",
  shade: "#050b19aa",
};
function index(parts) {
  const cells = new Map(),
    large = [];
  for (const [k, rings] of parts) {
    let x = Infinity,
      y = Infinity,
      X = -Infinity,
      Y = -Infinity;
    for (const [u, v] of rings[0]) {
      x = Math.min(x, u);
      X = Math.max(X, u);
      y = Math.min(y, v);
      Y = Math.max(Y, v);
    }
    const f = { k, rings, x, y, X, Y };
    if ((X - x + 16) * (Y - y + 16) > 6400) {
      large.push(f);
      continue;
    }
    for (let a = Math.floor(x / 16); a <= X / 16; a++)
      for (let b = Math.floor(y / 16); b <= Y / 16; b++) {
        const n = a * 1000 + b;
        if (!cells.has(n)) cells.set(n, []);
        cells.get(n).push(f);
      }
  }
  return (x, y, X, Y) => {
    const list = new Set(large);
    for (let a = Math.floor(x / 16); a <= X / 16; a++)
      for (let b = Math.floor(y / 16); b <= Y / 16; b++)
        for (const f of cells.get(a * 1000 + b) || []) list.add(f);
    return [...list].filter((f) => f.x < X && f.X > x && f.y < Y && f.Y > y);
  };
}
export function cartography([geometry, streets, terrain, footprints]) {
  const query = index([
    ...geometry
      .filter(([k]) => k !== "building")
      .map(([k, line]) => [k, [line]]),
    ...footprints.map((p) => ["building", p]),
    ...Object.entries(terrain).flatMap(([k, a]) => a.map((p) => [k, p])),
  ]);
  return (ctx, X, Y, z, size, mode, names) => {
    const s = 2 ** z,
      c = mode === "day" ? day : night,
      pad = 12 + s * 0.5;
    const features = query(
      (X - pad) / s,
      (Y - pad) / s,
      (X + size + pad) / s,
      (Y + size + pad) / s,
    );
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Sin fondo ni rellenos de terreno: debajo quedan las teselas base,
    // que conservan la forma original de la costa a cualquier zoom. El
    // vector simplificado solo aporta calles, edificios y nombres.
    function trace(f, offset = 0) {
      ctx.beginPath();
      for (const ring of f.rings) {
        let start = true;
        for (const [u, v] of ring) {
          const a = u * s - X + offset * 0.6,
            b = v * s - Y + offset;
          if (start) ctx.moveTo(a, b);
          else ctx.lineTo(a, b);
          start = false;
        }
        if (f.k in c && f.k !== "street" && f.k !== "highway") ctx.closePath();
      }
    }
    const widths = { minor: 0.095, street: 0.152, main: 0.22, highway: 0.3 };
    const roads = features
      .filter((f) => f.k in widths)
      .sort((a, b) => widths[a.k] - widths[b.k]);
    for (let pass = z < 3 ? 1 : 0; pass < 2; pass++)
      for (const f of roads) {
        if (z < 2 && f.k === "minor") continue;
        trace(f);
        ctx.lineWidth =
          Math.max(
            f.k === "highway" ? 1.45 : f.k === "main" ? 1 : 0.52,
            s * widths[f.k],
          ) + (pass ? 0 : 1.7);
        ctx.strokeStyle = pass
          ? f.k === "highway"
            ? c.highway
            : c.street
          : c.edge;
        ctx.stroke();
      }
    if (z >= 2) {
      const buildings = features.filter((f) => f.k === "building");
      for (const f of buildings) {
        trace(f, Math.min(10, 0.085 * s + 1));
        ctx.fillStyle = c.shade;
        ctx.fill("evenodd");
      }
      for (const f of buildings) {
        trace(f);
        ctx.fillStyle = c.building;
        ctx.fill("evenodd");
        if (z >= 3) {
          ctx.strokeStyle = c.outline;
          ctx.lineWidth = z >= 6 ? 2.6 : 1.6;
          ctx.stroke();
          if (z >= 5) {
            ctx.save();
            ctx.clip("evenodd");
            trace(f, z >= 7 ? 4 : 2);
            ctx.strokeStyle = c.light;
            ctx.lineWidth = z >= 7 ? 2.2 : 1.3;
            ctx.stroke();
            ctx.restore();
          }
        }
      }
    }
    if (names && z >= 3) {
      ctx.font = "bold " + (z >= 6 ? 16 : 13) + "px sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = c.street;
      ctx.fillStyle = mode === "day" ? "#334058" : "#fff";
      // Solo hay 136 calles con nombre y un rótulo por calle casi nunca
      // cae en pantalla: se repite a lo largo de la vía cada ~110 px.
      for (const [name, [u, v, dx, dy, len]] of Object.entries(streets)) {
        const step = 110 / s,
          n = Math.max(1, Math.floor((len || 0.5) / step));
        for (let i = -n; i <= n; i++) {
          const px = (u + dx * i * step * 2) * s - X,
            py = (v + dy * i * step * 2) * s - Y;
          if (px < -130 || px > size + 130 || py < -130 || py > size + 130)
            continue;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(Math.atan(dy / (dx || 0.001)));
          ctx.strokeText(name, 0, 4);
          ctx.fillText(name, 0, 4);
          ctx.restore();
        }
      }
    }
  };
}
