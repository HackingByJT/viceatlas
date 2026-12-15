import fs from "node:fs";
import { extras, natives, classify, supplement } from "./taxonomy.mjs";
const read = (f) => JSON.parse(fs.readFileSync("/tmp/" + f));
const data = read("original.json");
const raw = read("locations.json"),
  loc = read("l10n-es.json");
const byId = new Map(raw.map((i) => [i.id, i]));
for (const [k, [label]] of Object.entries(extras))
  data.cats[k] = [label, "#ffe0a6", ""];
for (const p of data.items) p.k = classify(byId.get(p.id));
for (const r of raw.filter((r) => r.kind === "weapon"))
  data.items.push({
    id: r.id,
    k: classify(r),
    x: r.x,
    y: r.y,
    title: data.cats[classify(r)][0],
    zone: r.area || "Leonida",
    hint: "",
  });
const existing = new Set(data.items.map((p) => p.id));
for (const r of raw) {
  const k = classify(r);
  if (existing.has(r.id) || !extras[k] || r.type === "Pay 'n' Spray") continue;
  const t = loc.items[r.id] || {};
  data.items.push({
    id: r.id,
    k,
    x: r.x,
    y: r.y,
    title: t.n || loc.names[r.name] || r.name || extras[k][0],
    zone: r.area || r.region || "Leonida",
    hint: t.d || "",
    photo: r.screenshot,
  });
}
for (const f of Object.keys(natives))
  data.items.push(...supplement(f, read(f)));
data.items = data.items.filter((p) => p.id !== "safehouse-007");
for (const [k, n] of Object.entries({
  safehouse: "Pisos francos",
  bank: "Bancos",
  arcade: "Máquinas recreativas",
  leisure: "Cines",
  basejump: "Saltos BASE",
  stunt: "Saltos acrobáticos",
  building: "Lugares emblemáticos",
  food: "Restaurantes",
  waink: "WAiNK · Curiosidades",
  vehicle: "Vehículos destacados",
  easteregg: "Secretos y referencias",
  magazine: "Revistas y libros",
  clothing: "Prendas para recoger",
}))
  data.cats[k][0] = n;
for (const k of Object.keys(data.cats))
  if (!data.items.some((p) => p.k === k)) delete data.cats[k];
console.log(
  data.items.length,
  new Set(data.items.map((p) => p.id)).size,
  Object.keys(data.cats).length,
);
fs.writeFileSync("data.json", JSON.stringify(data));
