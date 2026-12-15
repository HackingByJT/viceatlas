import {
  Home,
  Banknote,
  Flag,
  Gem,
  GalleryVerticalEnd,
  Car,
  Package,
  Shirt,
  Utensils,
  MapPin,
  Store,
} from "lucide-react";
export const groups = [
  ["Personal", Home, ["safehouse"]],
  ["Atracos y dinero", Banknote, ["bank", "safe", "loot", "atm"]],
  [
    "Actividades",
    Flag,
    ["stunt", "race", "arcade", "fishing", "basejump", "leisure"],
  ],
  [
    "Coleccionables",
    Gem,
    [
      "flamingo",
      "scoop",
      "waink",
      "magazine",
      "underwater",
      "doubloon",
      "meteorite",
      "bottle",
      "bookswap",
      "mural",
      "streetart",
      "easteregg",
    ],
  ],
  ["Cartas coleccionables", GalleryVerticalEnd, ["card"]],
  ["Vehículos", Car, ["vehicle", "transport"]],
  ["Objetos", Package, ["package"]],
  ["Estilo", Shirt, ["clothing", "watch"]],
  ["Comida y bebida", Utensils, ["food"]],
  ["Tiendas y servicios", Store, ["shop"]],
  ["Lugares", MapPin, ["civic", "building"]],
];
export const counties = [
  ["Lummox", 404, 286],
  ["Kelly", 333, 423],
  ["Leonard", 498, 363],
  ["Vice-Dale", 501, 531],
  ["Mariana", 383, 660],
].map(([name, x, y]) => ({ name: name + " County", x, y, county: true }));
import { folders } from "./taxonomy.mjs";
import data from "./data.json" with { type: "json" };
for (const group of groups) {
  const keys = group[2].filter(
    (k) => data.cats[k] && k !== "easteregg" && k !== "loot",
  );
  if (group[0] === "Lugares") keys.push("easteregg");
  if (group[0] === "Coleccionables") keys.push("loot", "playlist", "treasure");
  group[2] = [
    ...Object.keys(folders[group[0]] || {}).filter((k) => data.cats[k]),
    ...keys,
  ];
  if (group[0] === "Tiendas y servicios")
    group[2] = group[2].filter((k) => k !== "atm");
  if (group[0] === "Objetos") group[0] = "Armas y objetos";
}

for (let i = groups.length - 1; i >= 0; i--)
  if (!groups[i][2].length) groups.splice(i, 1);
