import React from "react";
import { MapPin, Check } from "lucide-react";
import { cards, missions, w } from "./extra.json";
import towns from "./towns.json";
import { groups } from "./groups.mjs";
const wiki = "https://gta.wiki/w/";
export const sections = ["Moses", "Wyman", "Cartas", "Misiones", "Premios"];
export function gate(p) {
  if (p.k === "wyman" || (p.k === "request" && /Moses|Wyman/.test(p.title)))
    return 2;
  if (p.k === "request" && /Randy/.test(p.title)) return 3;
  return Number(p.hint?.match(/(?:Chapter|Capítulo)\s*(\d)/i)?.[1] || 0);
}
const stunt =
  "Acrobacias ingeniosas al completar 250 acrobacias. Para el 100 % cuentan 300 entre las cuatro modalidades.";
const rewards = {
  stunt,
  bridge: stunt,
  knife: stunt,
  basejump: stunt,
  hoop: "Encesta en 90 canastas distintas para el 100 %.",
  pool: "Vence a 5 rivales distintos para el 100 %.",
  mini: "Juega en dos campos para el 100 %.",
  range:
    "El tirador al conseguir todos los oros. Objetivo del 100 % · 42 oros.",
  race: "Dinero antes que prestigio al ganar 20 carreras distintas. Gana 30 para el 100 %.",
  challenge: "Consigue 10 medallas de oro para el 100 %.",
  drone:
    "A toda diversión al ganar en todas las ubicaciones de Top Fun. Completa los 42 contrarrelojes para el 100 %.",
  fishing: "Picó el anzuelo al vencer a Cal en un desafío de pesca.",
  hunting: "Presa legítima al completar una cacería de animal único para Bret.",
  arcade:
    "Maestría con el mando al terminar un juego. Prueba cuatro para el 100 %.",
  meditation:
    "Actitud mental positiva al meditar en todos los puntos. Visita 15 para el 100 %.",
  gym: "Fuerza para mejorar la salud y cardio para aumentar la resistencia.",
  event: "Tras Gone Fishing. El resultado depende del encuentro.",
  parachute:
    "Recoge el paracaídas como equipo. Para el progreso de acrobacias consulta Saltos BASE. No hay pago individual confirmado.",
  golf: "Los campos de minigolf tienen un objetivo propio. No se ha confirmado un premio de golf convencional.",
  leisure:
    "El cine de Port Gellhorn figura como ubicación estimada. No hay recompensa documentada.",
  compound: "Las operaciones de bandas cuentan para el 100 % (39).",
};
export function buildBook(items) {
  const by = Object.fromEntries(items.map((p) => [p.id, p]));
  for (const p of items) {
    if (w[p.id]) {
      const [a, title] = w[p.id];
      p.title = title.replace("part", "· pieza");
      p.hint = a.d;
    }
    if (p.id === "jr-wyman_scrapyard") p.title = "Taller de Wyman";
    if (p.k === "request" && p.title.includes("Moses"))
      p.hint =
        "Capítulo 2 · Entrega el vehículo sin rastreador en Watkins Auto Parts.";
  }
  const points = [];
  function point(id, k, pos, title, zone, hint, url) {
    if (!pos) return;
    const p = {
      id,
      k,
      x: pos[0],
      y: pos[1],
      title,
      zone,
      hint,
      source: wiki + url,
    };
    points.push(p);
    return p;
  }
  const sets = Object.entries(cards).map(([name, rows], i) => [
    name,
    rows.map(([n, title, value, key, pos]) => {
      const match = by[key],
        hint = match?.title.includes(title) ? match.hint : "";
      return point(
        "album-" + i + "-" + n,
        "card",
        pos,
        title,
        name,
        value + " · Marca la carta después de venderla. " + hint,
        "Collectible_Cards",
      );
    }),
  ]);
  const contacts = Object.entries(missions).map(([name, rows], i) => [
    name,
    rows.map(([ch, title, hero, trophy, pos, note, reward], j) => {
      const id = "mis-" + i + "-" + j;
      const hint =
        (reward ? "Recompensa: " + reward + " · " : "") +
        (note ? note + " · " : "") +
        hero
          .replace(" or ", " o ")
          .replace(" solo only", " en solitario")
          .replace("night only", "solo de noche")
          .replace(" only", " en solitario")
          .replace(" & ", " y ")
          .replace("night only", "solo de noche")
          .replace(
            "after replying to Wyman 's message after Billy's phone call",
            "responde a Wyman tras la llamada de Billy",
          )
          .replace(
            "after replying to Billy's message",
            "responde al mensaje de Billy",
          )
          .replace("after ", "tras ")
          .replace("during ", "durante ")
          .replace("while accumulating", "mientras reúnes")
          .replace(" for ", " para ")
          .replace(" and ", " y ") +
        (trophy.toLowerCase() === "yes" ? " · Trofeo Extraños y locos" : "");
      return {
        ch,
        id,
        title,
        hint,
        p: point(
          id,
          "event",
          pos,
          title,
          name,
          hint,
          "Strangers_%26_Freaks_in_GTA_VI",
        ),
      };
    }),
  ]);
  return { by, sets, contacts, points };
}
export function Chapter({ chapter, setChapter }) {
  return (
    <select
      aria-label="Capítulo desbloqueado"
      value={chapter}
      onChange={(e) => setChapter(+e.target.value)}
    >
      <option value={0}>Todos los capítulos</option>
      {[1, 2, 3, 4].map((n) => (
        <option key={n} value={n}>
          Hasta el capítulo {n}
        </option>
      ))}
    </select>
  );
}
export default function Book({
  book,
  chapter,
  setChapter,
  page,
  go,
  show,
  tracks,
  mark,
  done,
  toggle,
  items,
  cats,
  jumpTo,
  allCards,
}) {
  const { by, sets, contacts } = book;
  const completed = sets.filter(([, a]) => a.every((p) => tracks[p.id])).length;
  const collection = Object.keys(w)
    .map((k) => by[k])
    .filter(Boolean);
  const cars = [4, 7, 3, 9, 10, 1, 5]
    .map((n) => by["vehicle-request-" + String(n).padStart(3, "0")])
    .filter(Boolean);
  function row(p, id = p.id, title = p.title, info = p.hint, group = [p]) {
    const found = p?.k === "wyman",
      checked = found ? done.has(id) : !!tracks[id];
    return (
      <div className="goal" key={id}>
        <button
          className="tick"
          aria-label={title}
          aria-pressed={checked}
          onClick={() => (found ? toggle(id) : mark(id))}
        >
          {checked && <Check size={16} />}
        </button>
        <div>
          {title}
          <small>{info}</small>
        </div>
        {p && (
          <button aria-label={"Mapa · " + title} onClick={() => show(p, group)}>
            <MapPin size={18} />
          </button>
        )}
      </div>
    );
  }
  const link = (p, title) =>
    p && (
      <button className="randyLink" onClick={() => show(p, [p])}>
        {title} ↗
      </button>
    );
  const zones = {
    "The Unknown Stuntman": "Ocean Beach",
    "Trial by Tire": "La Perle",
    "Quit Your Job, Sell Your House": "Peacock Bay",
    "Steal the Gold Blammer": "Rockridge",
    "AudaCity Stunts": "Downtown",
  };
  const targets = {
    "Bad Driver!": [by["bar-004"], by["vehicle-spawn-335"]].filter(Boolean),
    "President Russo's Bunkers": [
      by["easter-egg-149"],
      by["easter-egg-151"],
    ].filter(Boolean),
    "AudaCity Stunts": items.filter((p) => p.k === "stunt"),

    "Steal Vehicles for Moses": cars,
    "Take Out Kitty Litter": items.filter((p) => p.k === "kittylab"),
    "Yasmani's Bank Jobs": items.filter((p) => p.k === "bank"),
    "Yasmani's Payday Loans Jobs": items.filter((p) => p.k === "payday"),
    "Yasmani's ATM Jobs": items.filter((p) => p.k === "towatm"),
    "Scarlet Sun": ["random-event-315", "random-event-632", "random-event-633"]
      .map((id) => by[id])
      .filter(Boolean),
    "Search the Dive Sites": ["treasure-001", "treasure-002"]
      .map((id) => by[id])
      .filter(Boolean),
  };
  const source = [
    "Moses_Watkins",
    "Wyman_Car_Collection",
    "Collectible_Cards",
    "Strangers_%26_Freaks_in_GTA_VI",
    "100%25_Completion_in_GTA_VI",
  ][page];
  return (
    <div className="guide book">
      <div className="booknav">
        {sections.map((s, i) => (
          <button key={s} aria-pressed={page === i} onClick={() => go(i)}>
            {s}
          </button>
        ))}
      </div>
      <Chapter {...{ chapter, setChapter }} />
      <p>
        El filtro incluye capítulos anteriores y puntos sin requisito conocido.
        Algunas misiones también dependen de la historia.
      </p>
      {chapter === 1 && page < 2 ? (
        <p>Disponible desde el capítulo 2.</p>
      ) : page === 0 ? (
        <>
          <h2>
            Moses Watkins · {cars.filter((p) => tracks["moses:" + p.id]).length}
            /7
          </h2>
          <p>
            Empieza con Daily Driver. Después entrega los seis vehículos en
            orden, sin rastreador. Pagos de $1.400 a $6.310 según el encargo.
          </p>
          {link(by["fence-007"], "Entrega · Watkins Auto Parts")}
          {cars.map((p, i) =>
            row(
              p,
              "moses:" + p.id,
              p.title.split(" (")[0],
              i ? "Encargo " + i + " · " + p.zone : "Daily Driver · blanco",
              cars,
            ),
          )}
          <p>
            Cuando recibas el mensaje de Moses, recoge su Sultan en el garaje
            lateral.
          </p>
          {link(by["standout-vehicle-200"], "Regalo · Sultan")}
        </>
      ) : page === 1 ? (
        <>
          <h2>
            Clásicos de Wyman ·{" "}
            {collection.filter((p) => done.has(p.id)).length}/15
          </h2>
          <p>
            Completa Thrillbillies con Billy. Recibes $200 por pieza y pagas
            $1.500 por montaje.
          </p>
          {link(by["jr-wyman_scrapyard"], "Ver taller")}
          {[0, 3, 6, 10].map((n, i) => {
            const a = collection.slice(n, [3, 6, 10, 15][i]);
            return (
              <details key={n}>
                <summary>
                  {a[0]?.title.split(" ·")[0]} ·{" "}
                  {a.filter((p) => done.has(p.id)).length}/{a.length}
                </summary>
                {a.map((p) => row(p, p.id, p.title, p.hint, a))}
                {row(null, "built:" + n, "Montaje terminado", "")}
              </details>
            );
          })}
          {row(
            null,
            "deviant",
            "Deviant del 72",
            "Sin piezas adicionales. Espera la llamada de Wyman.",
          )}
        </>
      ) : page === 2 ? (
        <>
          <h2>Álbum · {completed}/18</h2>
          <p>
            480 cartas únicas tras Gone Fishing. Marca las vendidas en una casa
            de empeños. Completa 3 series para el trofeo y 15 para el 100 %.
          </p>
          <button className="randyLink" onClick={allCards}>
            Ver todas las ubicaciones de recogida
          </button>
          {sets.map(([name, a]) => (
            <details key={name}>
              <summary>
                {name} · {a.filter((p) => tracks[p.id]).length}/{a.length}
              </summary>
              {a.map((p) =>
                row(
                  p,
                  p.id,
                  "#" + p.id.split("-").pop() + " " + p.title,
                  p.hint,
                  a,
                ),
              )}
            </details>
          ))}
        </>
      ) : page === 3 ? (
        <>
          <h2>Misiones por personaje</h2>
          <p>
            Los pines incluyen inicios, objetivos y lugares de referencia. Los
            encargos sin coordenadas comprobadas se muestran sin pin. Las
            misiones de Shirley Baker se pueden perder.
          </p>
          {contacts.map(([name, a]) =>
            chapter && a[0].ch > chapter ? null : (
              <details key={name}>
                <summary>
                  {name} · {a.filter((x) => tracks[x.id]).length}/{a.length}
                </summary>
                <p>{a[0].ch ? "Capítulo " + a[0].ch : "Cualquier capítulo"}</p>
                {a.map((x) => {
                  const locations = targets[x.title];
                  const zone = towns.find((t) => t.name === zones[x.title]);
                  return (
                    <React.Fragment key={x.id}>
                      {row(
                        x.p,
                        x.id,
                        x.title,
                        x.hint,
                        a.map((y) => y.p).filter(Boolean),
                      )}
                      {zone && (
                        <button
                          className="randyLink"
                          onClick={() => jumpTo(zone)}
                        >
                          Ver zona · {zone.name}
                        </button>
                      )}
                      {!x.p &&
                        name === "Yasmani Cabrera" &&
                        link(by["fence-013"], "Contacto · Yasmani")}
                      {locations?.length > 0 && (
                        <button
                          className="randyLink"
                          onClick={() => show(locations[0], locations)}
                        >
                          Ver ubicaciones relacionadas · {locations.length}
                        </button>
                      )}
                    </React.Fragment>
                  );
                })}
              </details>
            ),
          )}
        </>
      ) : (
        <>
          <h2>Premios y objetivos</h2>
          <p>
            Los objetivos del 100 % se muestran aparte de los pagos. Solo se
            indican importes documentados.
          </p>
          <details>
            <summary>Pagos de misiones y encargos</summary>
            {(!chapter || chapter >= 2) && (
              <>
                <p>
                  Moses · entre $1.400 y $6.310 por encargo. Al completar la
                  lista, recoge el Sultan.
                </p>
                <p>
                  Wyman · $200 por pieza. El montaje cuesta $1.500 por coche.
                </p>
              </>
            )}
            {(!chapter || chapter >= 3) && (
              <>
                <p>
                  Randy · Pegassi Tempesta tras completar la lista de
                  exportación.
                </p>
                <p>
                  Pilot Pete · $20.000 por cada una de las tres últimas misiones
                  de The Last Mile.
                </p>
              </>
            )}
            {(!chapter || chapter >= 4) && (
              <p>
                Felipe · $20.000 o un Impaler de 1980 según el desenlace de Bad
                Driver!
              </p>
            )}
          </details>
          {groups
            .find((g) => g[0] === "Actividades")[2]
            .map((k) => {
              const a = items.filter(
                (p) => p.k === k && (!chapter || gate(p) <= chapter),
              );
              return (
                <details key={k}>
                  <summary>
                    {cats[k][0]} · {a.length}
                  </summary>
                  <p>{rewards[k] || "Recompensa específica sin confirmar."}</p>
                  {a.length > 0 && (
                    <button className="randyLink" onClick={() => show(a[0], a)}>
                      Mostrar en el mapa
                    </button>
                  )}
                  {a
                    .filter((p) => /\$|recompensa|premio/.test(p.hint))
                    .map((p) => (
                      <div className="goal" key={p.id}>
                        <div>
                          {p.title}
                          <small>{p.hint}</small>
                        </div>
                        <button
                          onClick={() => show(p, [p])}
                          aria-label={"Localizar " + p.title}
                        >
                          <MapPin size={16} />
                        </button>
                      </div>
                    ))}
                </details>
              );
            })}
        </>
      )}
      <p>
        <a href={wiki + source} target="_blank" rel="noreferrer">
          GTA Wiki · Datos adaptados ↗
        </a>
      </p>
    </div>
  );
}
