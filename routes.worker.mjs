import { network } from "./roads.mjs";
let graph;
onmessage = async ({ data: { id, base, stops } }) => {
  try {
    graph ??= fetch(base + "graph.json")
      .then((r) => r.json())
      .then(network);
    const route = await graph;
    const paths = stops
      .slice(1)
      .map((end, i) => route(stops[i], end).map(([x, y]) => [-y, x]));
    postMessage({ id, paths });
  } catch {
    graph = null;
    postMessage({ id });
  }
};
