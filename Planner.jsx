import React, { useState } from "react";
import {
  Trash2,
  ArrowUp,
  ArrowDown,
  Plus,
  Heart,
  Route,
  MapPin,
} from "lucide-react";
export function Planner({
  tab,
  personal,
  change,
  stops,
  favs,
  show,
  start,
  edit,
  fit,
  add,
  remove,
  status,
  retry,
}) {
  const [name, set] = useState("");
  if (tab === 8)
    return (
      <div className="guide">
        <h2>Glitches activos</h2>
        <p>
          Sin casos verificados tras la última actualización. No se ha podido
          confirmar el número del último parche.
        </p>
        <p>
          Para aparecer aquí, cada fallo necesita una versión del juego, una
          plataforma y una prueba posterior al parche. No se muestran informes
          antiguos como activos.
        </p>
        <a
          target="_blank"
          rel="noreferrer"
          href="https://support.rockstargames.com/"
        >
          Consultar actualizaciones de Rockstar ↗
        </a>
      </div>
    );
  const ids = personal.route;
  function move(i, n) {
    const r = [...ids];
    [r[i], r[n]] = [r[n], r[i]];
    change({ route: r });
  }
  function optimize() {
    let r = [stops[0]],
      left = stops.slice(1);
    while (left.length) {
      const a = r.at(-1),
        d = (p) => Math.hypot(p.x - a.x, p.y - a.y);
      left.sort((b, c) => d(b) - d(c));
      r.push(left.shift());
    }
    change({ route: r.map((i) => i.id) });
  }
  const line = (p, i, route = false) => (
    <div className="goal" key={p.id}>
      <button className="titlePoint" onClick={() => show(p)}>
        {route ? i + 1 + ". " : ""}
        {p.title}
      </button>
      {route ? (
        <>
          <button
            aria-label="Subir"
            disabled={!i}
            onClick={() => move(i, i - 1)}
          >
            <ArrowUp />
          </button>
          <button
            aria-label="Bajar"
            disabled={i === ids.length - 1}
            onClick={() => move(i, i + 1)}
          >
            <ArrowDown />
          </button>
        </>
      ) : (
        <button
          aria-label="Añadir parada"
          disabled={ids.includes(p.id)}
          onClick={() => add(p)}
        >
          <Route />
        </button>
      )}
      <button
        aria-label="Quitar"
        onClick={() =>
          route ? change({ route: ids.filter((k) => k !== p.id) }) : remove(p)
        }
      >
        <Trash2 />
      </button>
    </div>
  );
  return (
    <div className="guide planner">
      <h2>{tab === 6 ? "Mis lugares" : "Planificador de rutas"}</h2>
      <button onClick={retry} className="cloud">
        {status}
      </button>
      {tab === 6 ? (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim()) start(name.trim());
            }}
          >
            <input
              required
              placeholder="Nombre del marcador"
              value={name}
              maxLength={70}
              onChange={(e) => set(e.target.value)}
            />
            <button className="album">
              <MapPin size={16} />
              Elegir ubicación en el mapa
            </button>
          </form>
          <h3>Marcadores · {personal.pins.length}</h3>
          {personal.pins.map((p, i) => line(p, i))}
          <h3>Favoritos · {favs.length}</h3>
          {!favs.length && <p>Abre una ficha en el mapa y pulsa el corazón.</p>}
          {favs.map((p, i) => line(p, i))}
        </>
      ) : (
        <>
          <p>
            Añade paradas desde las fichas del mapa o «Mis lugares». Las rutas
            azules siguen la red vial aproximada. Los tramos discontinuos unen
            puntos sin una conexión trazada. No se tienen en cuenta sentidos de
            circulación.
          </p>
          {stops.map((p, i) => line(p, i, true))}
          {stops.length > 1 && (
            <>
              <button className="album" onClick={fit}>
                Ver recorrido
              </button>
              <button
                className="album"
                onClick={() => change({ route: [...ids].reverse() })}
              >
                Invertir recorrido
              </button>
            </>
          )}
          {stops.length > 2 && (
            <button className="album" onClick={optimize}>
              Ordenar por cercanía desde el inicio
            </button>
          )}
          {stops.length > 0 && (
            <button
              className="album"
              onClick={() => {
                if (confirm("¿Vaciar la ruta?")) change({ route: [] });
              }}
            >
              Vaciar ruta
            </button>
          )}
        </>
      )}
    </div>
  );
}
