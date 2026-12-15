const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function network(lines) {
  const nodes = new Map();
  function node(pt) {
    const id = pt.join(",");
    if (!nodes.has(id)) nodes.set(id, { pt, edges: [] });
    return nodes.get(id);
  }
  for (const line of lines) {
    let a = node(line[0]);
    for (let i = 1; i < line.length; i++) {
      const b = node(line[i]),
        d = distance(a.pt, b.pt);
      a.edges.push([b, d]);
      b.edges.push([a, d]);
      a = b;
    }
  }
  let biggest = [];
  for (const n of nodes.values()) {
    if (n.used) continue;
    let part = [n];
    n.used = true;
    for (const u of part)
      for (const [v] of u.edges)
        if (!v.used) {
          v.used = true;
          part.push(v);
        }
    if (part.length > biggest.length) biggest = part;
  }
  function near(p) {
    let best = Infinity,
      result;
    for (const n of biggest) {
      const d = distance(p, n.pt);
      if (d < best) {
        best = d;
        result = n;
      }
    }
    return result;
  }
  return (a, b) => {
    const start = near(a),
      end = near(b);
    if (!start || distance(start.pt, a) > 5 || distance(end.pt, b) > 5)
      return [];
    const cost = new Map([[start, 0]]),
      prev = new Map(),
      pending = new Set([start]);
    while (pending.size) {
      let u,
        score = Infinity;
      for (const n of pending) {
        const f = cost.get(n) + distance(n.pt, end.pt);
        if (f < score) {
          score = f;
          u = n;
        }
      }
      if (u === end) {
        const path = [];
        while (u) {
          path.push(u.pt);
          u = prev.get(u);
        }
        return path.reverse();
      }
      pending.delete(u);
      for (const [v, d] of u.edges) {
        const next = cost.get(u) + d;
        if (next < (cost.get(v) ?? Infinity)) {
          cost.set(v, next);
          prev.set(v, u);
          pending.add(v);
        }
      }
    }
    return [];
  };
}
