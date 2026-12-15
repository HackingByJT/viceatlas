import source from "./randy.json" with { type: "json" };
import towns from "./towns.json" with { type: "json" };
export const wiki = "https://gta.wiki/w/Randy%27s_Wish_List";
const tips = {
  1: "Busca entre las casas parecidas que menciona Randy cerca de Belville.",
  4: "Hay una pista en la cabaña Angler’s Retreat del complejo Tallaloko, junto a las pistas de tenis.",
  6: "La pista de Randy apunta al coche de su mecánico en poder de M7.",
  7: "Busca en la última mansión de Palladia Lane, en Peacock Estates.",
  8: "Waxman Island, durante la misión «Steal the Coquette D10».",
  11: "Aparece en la misión «Clonin’ Keys, Makin’ Gs».",
  13: "Randy menciona a un policía que compró este modelo.",
  18: "Randy habla de un jubilado que lo conduce en Waning Sands.",
  20: "Mira en la sala de exposición de Sunrise Premium Autos.",
  21: "Encargo de historia en el club de campo de Leaflinks durante «¡Dale Mamba!».",
  22: "Encargo de historia en Dalton Island durante «Mansion Thrax».",
};
const labels = {
  mission: "Misión",
  tip: "Pista de Randy",
  shared: "Plaza compartida",
  park: "Posible aparcamiento",
  delivery: "Punto de entrega",
  reported: "Avistamiento",
};
const notes = {
  delivery:
    "Entrega aquí los coches de la lista. Habla con Randy para pedir una pista sobre uno de los pendientes.",
  shared: "También pueden aparecer otros coches en esta plaza.",
  park: "Aparcamiento registrado por la comunidad. El coche puede no estar aquí en tu partida.",
};
export const distance = (p, t) => Math.hypot(p.x - t.x, p.y - t.y);
function zone(p) {
  const near = towns.reduce((a, b) =>
    distance(a, p) < distance(b, p) ? a : b,
  );
  return (
    "Referencia: " +
    near.name +
    " · " +
    ((distance(near, p) * 32) / 1000).toFixed(1).replace(".", ",") +
    " km"
  );
}
export function catalog(items) {
  return source.map(([title, coords], i) => {
    const model = i + 1;
    const spots = coords.map(([x, y, kind]) => ({
      x,
      y,
      kind,
      id: "randy-" + model + "-" + x + "-" + y,
    }));
    if (model !== 23)
      for (const p of items) {
        if (!(
          (p.k === "request" && p.title === title + " (petición de Randy)") ||
          (p.title === title && /\brandy\b/i.test(p.hint))
        ))
          continue;
        const match = spots.find((t) => distance(p, t) < 0.8);
        if (match) {
          if (distance(p, match) < 0.25) match.photo = p.photo;
          continue;
        }
        spots.push({
          id: "randy-" + model + "-" + p.id,
          x: p.x,
          y: p.y,
          kind: "reported",
          hint: /^Unlocked/.test(p.hint) ? tips[model] : p.hint,
          photo: p.photo,
          original: p.id,
        });
      }
    const rank = ["mission", "tip", "reported", "park", "shared", "delivery"];
    spots.sort((a, b) => rank.indexOf(a.kind) - rank.indexOf(b.kind));
    return {
      title,
      model,
      tip: tips[model],
      spots: spots.map((p, j) => ({
        ...p,
        title,
        model,
        k: "request",
        zone: zone(p),
        label: labels[p.kind],
        hint: p.hint || notes[p.kind] || tips[model] || "Posible aparición",
        index: j,
      })),
    };
  });
}
