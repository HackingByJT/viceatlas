const out = process.argv[2] || "dist";
import { groups } from "./groups.mjs";
import data from "./data.json" with { type: "json" };
import { existsSync } from "node:fs";
import assert from "node:assert";
assert.deepEqual(
  groups.flatMap((g) => g[2]).sort(),
  Object.keys(data.cats).sort(),
);
for (const p of data.items)
  for (const mode of ["day", "night"])
    for (let z = 0; z <= 2; z++)
      assert(
        existsSync(
          out +
            "/base/" +
            mode +
            "-" +
            z +
            "-" +
            Math.floor((p.y * 2 ** z) / 256) +
            "-" +
            Math.floor((p.x * 2 ** z) / 256) +
            ".webp",
        ),
        p.id,
      );
console.log(groups.length, data.items.length);
import { steps, hints, trophyNames } from "./guide.mjs";
import trophies from "./trophies.json" with { type: "json" };
import animals from "./fauna.json" with { type: "json" };
import areas from "./areas.json" with { type: "json" };
import { readFileSync } from "node:fs";
assert.equal(Object.keys(areas).length, 5);
assert.equal(hints.length, trophies.length);
assert.equal(trophyNames.length, 55);
assert.equal(
  trophies.reduce((sum, r) => sum + r[1], 0),
  1000,
);
assert.equal(steps.flatMap((r) => r[1]).length, 35);
for (const k of Object.keys(data.cats))
  assert(existsSync(out + "/icons/" + k + ".svg"));
for (const [key, name, n] of animals) {
  const points = JSON.parse(readFileSync(out + "/fauna/" + key + ".json"));
  assert.equal(points.length, n);
  for (const [y, x] of points)
    for (let z = 0; z <= 2; z++)
      for (const m of ["night", "day"])
        assert(
          existsSync(
            out +
              "/base/" +
              m +
              "-" +
              z +
              "-" +
              Math.floor((-y * 2 ** z) / 256) +
              "-" +
              Math.floor((x * 2 ** z) / 256) +
              ".webp",
          ),
        );
}
console.log(
  animals.length,
  animals.reduce((n, a) => n + a[2], 0),
);
const footprints = JSON.parse(readFileSync(out + "/footprints.json"));
assert(footprints.length >= 8400);
assert(
  footprints.filter(
    (f) => Math.abs(f[0][0][0] - 415.8) < 6 && Math.abs(f[0][0][1] - 380.8) < 6,
  ).length >= 68,
);
assert.equal(new Set(data.items.map((i) => i.id)).size, data.items.length);
// Las 11 efigies del mono zorrillo (Skunk Ape) están en el catálogo con
// nombre buscable en español.
assert.equal(
  data.items.filter((i) => i.title.includes("mono zorrillo")).length,
  11,
);
for (const [k, n] of Object.entries({
  garage: 21,
  safehouse: 5,
  bridge: 202,
  hoop: 100,
  drone: 42,
  challenge: 13,
})) {
  assert.equal(data.items.filter((i) => i.k === k).length, n);
}
import { catalog } from "./randy.mjs";
const requests = catalog(data.items);
assert.equal(requests.length, 23);
assert.equal(requests[22].title, "Leonida Auto World");
const spots = requests.slice(0, 22).flatMap((m) => m.spots);
assert.equal(new Set(spots.map((p) => p.id)).size, spots.length);
assert(requests.every((m) => m.spots.length > 0));
assert(spots.every((p) => p.x > 176 && p.x < 667 && p.y > 200 && p.y < 775));
assert.equal(spots.filter((p) => p.kind !== "reported").length, 875);
console.log("Randy", spots.length);
import extra from "./extra.json" with { type: "json" };
import reports from "./patches.json" with { type: "json" };
const cards = Object.values(extra.cards);
assert.equal(cards.length, 18);
assert.equal(cards.flat().length, 480);
for (const set of cards)
  set.forEach(([n, title, value, , xy], i) => {
    assert.equal(+n, i + 1);
    assert(
      title &&
        /^\$[\d,]+$/.test(value) &&
        xy.length === 2 &&
        xy.every(Number.isFinite),
    );
  });
assert.equal(Object.keys(extra.w).length, 15);
for (const id of Object.keys(extra.w))
  assert(data.items.some((p) => p.id === id && p.k === "wyman"));
assert.equal(
  data.items.filter((p) => p.k === "request" && p.title.includes("Moses"))
    .length,
  7,
);
assert.equal(Object.values(extra.missions).flat().length, 74);
assert(Object.values(extra.missions).flat().every((m) => m[6]));
assert(reports.filter((r) => r.active).length >= 6);
for (const r of reports) {
  assert(r.version && r.date && r.source.startsWith("https://"));
  if (r.active) assert(r.platform && r.title);
}
import streetNames from "./streets.json" with { type: "json" };
assert(Object.keys(streetNames).length >= 136);
for (const line of Object.values(streetNames))
  assert(line.every(Number.isFinite));
for (const [, title, , , point] of Object.values(extra.missions).flat())
  if (point) assert(point.length === 2 && point.every(Number.isFinite), title);
import { indexAreas } from "./districts.mjs";
import cities from "./cities.json" with { type: "json" };
assert.equal(new Set(data.items.map((p) => p.id)).size, data.items.length);
for (const p of data.items)
  assert(p.title && Number.isFinite(p.x + p.y) && data.cats[p.k]);
const countyAt = indexAreas(areas),
  cityAt = indexAreas(cities);
for (const k of Object.keys(areas))
  assert(data.items.some((p) => countyAt(p.x, p.y) === k));
for (const k of Object.keys(cities))
  assert(data.items.some((p) => cityAt(p.x, p.y) === k));
assert.equal(cityAt(0, 0), "Sin asignar");
assert.equal(countyAt(0, 0), "Sin asignar");
// La partición de condados cubre todo el mapa, aguas incluidas: ningún
// punto del catálogo queda sin condado y los lugares ancla caen en el
// condado de la lista de regiones del juego (ver counties.py).
for (const p of data.items)
  assert.notEqual(countyAt(p.x, p.y), "Sin asignar", p.title);
import towns from "./towns.json" with { type: "json" };
const anchors = {
  "Saint Attaway Islands": "Lummox",
  "Mount Kalaga National Park": "Lummox",
  "Port Gellhorn": "Kelly",
  Ambrosia: "Kelly",
  "Buckskin Swamp": "Kelly",
  "Lake Leonida": "Leonard",
  Belville: "Leonard",
  "Waning Sands": "Leonard",
  Hamlet: "Vice-Dale",
  VCIA: "Vice-Dale",
  "Vice Beach": "Vice-Dale",
  Capri: "Mariana",
  Grassrivers: "Mariana",
  "Key Lento": "Mariana",
  Southwind: "Mariana",
};
for (const [name, county] of Object.entries(anchors)) {
  const town = towns.find((t) => t.name === name);
  assert(town, name);
  assert.equal(countyAt(town.x, town.y), county, name);
}
