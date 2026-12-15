import {extras} from "./taxonomy.mjs"
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as art from "lucide-react";
import { mkdirSync, writeFileSync } from "node:fs";
import data from "./data.json" with { type: "json" };
const icons = {
  flamingo: "Bird",
  card: "GalleryVerticalEnd",
  scoop: "Container",
  waink: "ScanLine",
  magazine: "Newspaper",
  underwater: "Waves",
  playlist: "Music2",
  stunt: "ArrowUpRight",
  race: "Flag",
  arcade: "Gamepad2",
  bank: "Landmark",
  loot: "Box",
  doubloon: "Coins",
  watch: "Watch",
  clothing: "Shirt",
  easteregg: "Egg",
  package: "PackageOpen",
  meteorite: "Orbit",
  treasure: "Gem",
  bottle: "Wine",
  bookswap: "BookOpen",
  mural: "PaintRoller",
  streetart: "SprayCan",
  vehicle: "Car",
  basejump: "Wind",
  fishing: "Fish",
  safe: "Vault",
  safehouse: "House",
  shop: "ShoppingBag",
  food: "Utensils",
  transport: "Bus",
  civic: "Building2",
  leisure: "Volleyball",
  building: "Hotel",
};
mkdirSync("public/icons", { recursive: true });
for (const k of Object.keys(data.cats)) {
  const I = art[icons[k]||extras[k][1]];
  if (!I) throw Error(k);
  let s = renderToStaticMarkup(
    React.createElement(I, { color: "#151822", strokeWidth: 2.4 }),
  );
  if (k === "card")
    s =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#ffd468" stroke="#392222" stroke-width="2"><rect x="4" y="6" width="12" height="16" rx="2" transform="rotate(-18 10 14)"/><rect x="10" y="2" width="12" height="16" rx="2" transform="rotate(10 16 10)"/></svg>';
  writeFileSync("public/icons/" + k + ".svg", s);
}
