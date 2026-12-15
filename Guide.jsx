import React, { useState } from "react";
import { steps, hints } from "./guide.mjs";
import trophies from "./trophies.json";
import animals from "./fauna.json";
import { PawPrint, MapPin, Check } from "lucide-react";
const families =
  "Aligátor|Anhinga|Armadillo|Barracuda|Lubina|Murciélago|Oso|Pez sol|Jabalí|Lince|Caimán|Caracara|Cardenal|Carpa|Gato|Bagre|Vaca|Carbonero|Gallina|Chimpancé|Pez chupador|Cobia|Cacatúa|Cormorán|Coyote|Cangrejo|Grulla|Cocodrilo|Cuervo|Pez damisela|Ciervo|Perro|Delfín|Dorado|Corvina|Pato|Águila|Anguila|Garceta|Halcón|Pinzón|Flamenco|Zorro|Fragata|Rana|Calamón|Alcatraz|Pejelagarto|Cabra|Ganso|Mero|Ronco|Gavilán|Garza|Arenque|Pez cerdo|Caballo|Ibis|Iguana|Medregal|Arrendajo|Medusa|Chorlitejo|Pez león|Colimbo|Macaco|Caballa|Manatí|Sinsonte|Varano|Mono|Ratón|Rata almizclera|Coipú|Zarigüeya|Orca|Oropéndola|Águila pescadora|Nutria|Búho|Pantera|Periquito|Loro|Pez loro|Pavo real|Pelícano|Palometa|Lucio|Cerdo|Paloma|Oso polar|Pargo|Conejo|Mapache|Rata|Raya|Petirrojo|Pez de mar|Correlimos|Andarríos|Gaviota|Tiburón|Oveja|Mofeta|Serpiente|Serpiente|Pargo|Róbalo|Pez ángel|Gorrión|Espátula|Ardilla|Raya látigo|Cigüeña|Pez azúcar|Pez sol|Cisne|Sábalo|Charrán|Tigre|Sapo|Tortuga terrestre|Atún|Pavo|Tortuga|Buitre|Ballena|Pájaro carpintero".split(
    "|",
  );
const genus = [...new Set(animals.map(([k]) => k.split("_")[0]))];
const norm = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const fauna = animals.map(([k, n, c]) => [
  k,
  families[genus.indexOf(k.split("_")[0])] + " · " + n,
  c,
]);
export default function Guide({ tab, tracks, update, view, animal, show }) {
  const [q, Q] = useState(""),
    [pending, P] = useState(false),
    [grade, G] = useState("");
  const isFauna = tab === 3,
    isCup = tab === 4;
  const rows = isFauna ? fauna : trophies;
  const id = (i) => (isFauna ? "a" + rows[i][0] : "t" + i);
  const count = rows.filter((_, i) => tracks[id(i)]).length;
  const match = (s, key) =>
    (!pending || !tracks[key]) && norm(s).includes(norm(q.trim()));
  const completed = steps
    .flatMap((a) => a[1])
    .filter(([s, n]) => tracks[s] >= n).length;
  const toggle = (key) => (
    <button
      className="tick"
      aria-label="Completado"
      aria-pressed={!!tracks[key]}
      onClick={() => update(key, !tracks[key])}
    >
      {tracks[key] && <Check size={15} />}
    </button>
  );
  const filtered = rows
    .map((r, i) => [...r, i])
    .filter(
      ([n, b, c, i]) =>
        (!grade || grade === c) &&
        match(n + " " + (isFauna ? "" : hints[i]), id(i)),
    );
  return (
    <div className="guide">
      <h2>
        {isFauna ? "Fauna" : isCup ? "Trofeos y logros" : "Guía del 100 %"}
        <span>
          {tab === 5 ? completed + " / 35" : count + " / " + rows.length}
        </span>
      </h2>
      {tab === 5 ? (
        <>
          <p>
            Termina la historia y consulta Progreso → Estadísticas → 100 %.
            Anota los valores del juego. El contador mide requisitos completos,
            no el porcentaje de la partida.
          </p>
          {steps.map(([title, entries]) => (
            <details open key={title}>
              <summary>
                {title} · {entries.filter(([s, n]) => tracks[s] >= n).length}/
                {entries.length}
              </summary>
              {entries.map(([s, n, k]) => (
                <div className="goal" key={s}>
                  <button
                    className="tick"
                    aria-pressed={tracks[s] === n}
                    aria-label={"Completar " + s}
                    onClick={() => update(s, tracks[s] === n ? 0 : n)}
                  >
                    {tracks[s] === n && <Check size={15} />}
                  </button>
                  <div>
                    {s}
                    {k && (
                      <button className="jump" onClick={() => view(k)}>
                        <MapPin size={13} />
                        {k === "fauna"
                          ? "Ver fauna"
                          : "Ver puntos relacionados"}
                      </button>
                    )}
                  </div>
                  {n > 1 && (
                    <small>
                      <input
                        aria-label={s}
                        inputMode="numeric"
                        type="number"
                        min="0"
                        max={n}
                        placeholder="0"
                        value={tracks[s] || ""}
                        onChange={(e) =>
                          update(
                            s,
                            Math.min(
                              n,
                              Math.max(0, Math.floor(Number(e.target.value))),
                            ),
                          )
                        }
                      />{" "}
                      / {n}
                    </small>
                  )}
                </div>
              ))}
            </details>
          ))}
        </>
      ) : (
        <>
          <p>
            {isFauna
              ? "Elige una especie para consultar posibles apariciones. Las fichas incluyen variantes. Marca las que hayas estudiado."
              : "Marca los que hayas desbloqueado. Incluye spoilers de la historia."}
          </p>
          {!isFauna && (
            <div className="grades">
              {["", "Platino", "Oro", "Plata", "Bronce"].map((g) => (
                <button key={g} aria-pressed={grade === g} onClick={() => G(g)}>
                  {g || "Todos"}
                </button>
              ))}
            </div>
          )}
          <div className="finder">
            <input
              type="search"
              placeholder={isFauna ? "Buscar animal…" : "Buscar trofeo…"}
              value={q}
              onChange={(e) => Q(e.target.value)}
            />
            <button aria-pressed={pending} onClick={() => P(!pending)}>
              Pendientes
            </button>
          </div>
          {!filtered.length && <p>Sin resultados.</p>}
          {filtered.map(([n, b, c, i]) => (
            <div key={id(i)} className="goal">
              {toggle(id(i))}
              {isFauna ? (
                <button
                  className="species"
                  aria-pressed={animal === n}
                  onClick={() => show(n, b)}
                >
                  <PawPrint size={17} />
                  <div>
                    {b}
                    <small>{c.toLocaleString("es")} puntos · Ver mapa</small>
                  </div>
                </button>
              ) : (
                <div>
                  <strong>{n}</strong>
                  <small>
                    {c} · {b} G
                  </small>
                  {hints[i]}
                </div>
              )}
            </div>
          ))}
        </>
      )}
      <p>
        {isFauna ? (
          <a
            href="https://jeanropke.github.io/GTAVIMap/"
            target="_blank"
            rel="noreferrer"
          >
            Datos de fauna de Jean Ropke · GTAVIMap
          </a>
        ) : (
          <>
            Adaptación en español de{" "}
            <a
              href={
                "https://gta.wiki/w/" +
                (isCup
                  ? "Achievements_and_Trophies_in_GTA_VI"
                  : "100%25_Completion_in_GTA_VI")
              }
              target="_blank"
              rel="noreferrer"
            >
              GTA Wiki
            </a>{" "}
            ·{" "}
            <a href="https://creativecommons.org/licenses/by-nc-sa/3.0/">
              CC BY-NC-SA 3.0
            </a>
          </>
        )}
      </p>
    </div>
  );
}
