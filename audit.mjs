import { readFileSync } from "node:fs";
import { natives, supplement } from "./taxonomy.mjs";
import data from "./data.json" with { type: "json" };
const directory = process.argv[2];
const get = async (file, url) => {
  if (directory) return JSON.parse(readFileSync(directory + "/" + file));
  const r = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw Error(file + " " + r.status);
  return r.json();
};
const raw = await get(
  "locations.json",
  "https://gta6.fbritoferreira.com/data/locations.json",
);
const other = (
  await Promise.all(
    Object.keys(natives).map(async (k) =>
      supplement(
        k,
        await get(
          k,
          "https://jeanropke.github.io/GTAVIMap/data/gtavi/" + k + ".json",
        ),
      ),
    ),
  )
).flat();
const ref = new Map([...raw, ...other].map((p) => [p.id, p]));
const issues = [];
for (const p of data.items) {
  const src = ref.get(p.id);
  if (!src || Math.hypot(p.x - src.x, p.y - src.y) > 0.001) issues.push(p.id);
}
console.log({
  total: data.items.length,
  coinciden: data.items.length - issues.length,
  revisar: issues,
});
if (issues.length) process.exitCode = 1;
