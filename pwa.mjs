import fs from "node:fs";
import { createHash } from "node:crypto";
const dir = process.argv[2] || "dist";
const files = fs
  .readdirSync(dir, { recursive: true })
  .filter((p) => fs.statSync(dir + "/" + p).isFile() && p !== "sw.js")
  .sort();
const template = fs.readFileSync("sw-template.js", "utf8");
const hash = createHash("sha256").update(template);
for (const path of files)
  hash.update(path).update(fs.readFileSync(dir + "/" + path));
// Precache ligero: solo lo imprescindible para abrir. La imagen de
// noche y los JSON de detalle (geometría, terreno, huellas, grafo) se
// descargan bajo demanda y quedan en caché al usarse; la descarga
// completa sin conexión sigue incluyéndolos.
const heavy = new Set([
  "map-night.webp",
  "catalog.json",
  "geometry.json",
  "terrain.json",
  "footprints.json",
  "graph.json",
]);
const core = files.filter(
  (p) => !heavy.has(p) && (!p.includes("/") || /^assets\//.test(p)),
);
fs.writeFileSync(
  dir + "/sw.js",
  template
    .replace("__HASH__", hash.digest("hex").slice(0, 16))
    .replace("__ALL__", JSON.stringify(files))
    .replace("__FILES__", JSON.stringify(core)),
);
fs.writeFileSync(dir + "/.nojekyll", "");
