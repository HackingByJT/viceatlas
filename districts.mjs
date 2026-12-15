// Group edges by horizontal strip, so each point tests only nearby edges.
export function indexAreas(areas) {
  const zones = Object.entries(areas).map(([name, shape]) => {
    const rows = new Map();
    for (const poly of shape.coordinates)
      for (const ring of poly)
        for (let i = 1; i < ring.length; i++) {
          const [x, y] = ring[i - 1],
            [u, v] = ring[i];
          if (y === v) continue;
          const edge = [x, y, (u - x) / (v - y), v];
          for (
            let n = Math.floor(Math.min(y, v));
            n <= Math.floor(Math.max(y, v));
            n++
          ) {
            if (!rows.has(n)) rows.set(n, []);
            rows.get(n).push(edge);
          }
        }
    return { name, rows };
  });
  return (x, y) => {
    for (const { name, rows } of zones) {
      let inside = false;
      for (const [a, b, s, d] of rows.get(Math.floor(y)) || [])
        if (b > y !== d > y && x < a + (y - b) * s) inside = !inside;
      if (inside) return name;
    }
    return "Sin asignar";
  };
}
