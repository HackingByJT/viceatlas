import { cartography } from "./draw.mjs";
import streets from "./streets.json";
let draw;
const queue = new Map();
let timer;
async function start(base) {
  const get = async (n) => (await fetch(base + n + ".json")).json();
  try {
    draw = cartography(
      await Promise.all([
        get("geometry"),
        streets,
        get("terrain"),
        get("footprints"),
      ]),
    );
    render();
  } catch {
    postMessage({ error: true });
  }
}
function render() {
  timer = null;
  if (!draw || !queue.size) return;
  const [id, { x, y, z, w, mode, names }] = queue.entries().next().value;
  queue.delete(id);
  try {
    const canvas = new OffscreenCanvas(w, w),
      ctx = canvas.getContext("2d");
    ctx.scale(w / 384, w / 384);
    draw(ctx, x * 384, y * 384, z, 384, mode, names);
    const image = canvas.transferToImageBitmap();
    postMessage({ id, image }, [image]);
  } catch {
    postMessage({ error: true });
    return;
  }
  if (queue.size) timer = setTimeout(render, 0);
}
onmessage = ({ data }) => {
  if (data.base) return start(data.base);
  if (data.cancel) {
    queue.delete(data.cancel);
    return;
  }
  queue.set(data.id, data);
  if (draw && !timer) timer = setTimeout(render, 0);
};
