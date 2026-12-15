import "leaflet/dist/leaflet.css";
import React, { useState as state, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  TreePalm,
  Search,
  Star,
  Camera,
  Car,
  ShoppingBag,
  Diamond,
  House,
  Flag,
  Utensils,
  Layers,
  Maximize,
  Minimize,
  Plus,
  Minus,
  LocateFixed,
  X,
  Check,
  ChevronLeft,
  Menu,
  ChevronDown,
  Info,
  Eye,
  EyeOff,
  Trophy,
} from "lucide-react";
import "@fontsource-variable/inter";
import "@fontsource/barlow-condensed/800-italic.css";
import "./style.css";
import L from "leaflet";
import { MarkerClusterGroup } from "leaflet.markercluster";
import { cats, items } from "./data.json";
import { GalleryVerticalEnd, Sun, Moon, Download, Upload } from "lucide-react";
const keys = ["card", ...Object.keys(cats).filter((k) => k !== "card")];
const counts = Object.fromEntries(
  keys.map((k) => [k, items.filter((i) => i.k === k).length]),
);
const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const number = (p) => p.id.split("-").pop();
const base = "https://gta6.fbritoferreira.com/";
const valid = new Set(items.map((p) => p.id));
const storeKey = "viceAtlas.leonida.v1";
const coord = (p) => [-p.y, p.x];
const bounds = [
  [-775, 176],
  [-217, 631],
];
const link = new URLSearchParams(location.search).get("id");
const initial = items.find((p) => p.id === link);
items.forEach(
  (p) =>
    (p.search = norm([p.id, p.zone, p.title, cats[p.k][0], p.hint].join(" "))),
);
function App() {
  const box = useRef(),
    map = useRef(),
    file = useRef();
  const [open, O] = state(innerWidth > 720),
    [mode, B] = state("night"),
    [active, A] = state([initial?.k || "card"]),
    [q, Q] = state(""),
    [hide, H] = state(false),
    [sel, S] = state(initial),
    [limit, R] = state(50),
    [list, T] = state(false);
  const [done, D] = state(() => {
    try {
      return new Set(
        JSON.parse(localStorage.getItem(storeKey) || "[]").filter((x) =>
          valid.has(x),
        ),
      );
    } catch {
      return new Set();
    }
  });
  const terms = norm(q.trim()).split(/\s+/);
  const filtered = React.useMemo(
    () =>
      items.filter(
        (p) =>
          (!hide || !done.has(p.id)) &&
          (q.trim()
            ? terms.every((s) => p.search.includes(s))
            : active.includes(p.k)),
      ),
    [q, active, hide, done],
  );
  function select(p) {
    S(p);
    if (innerWidth <= 720) O(false);
    history.replaceState(null, "", "?id=" + encodeURIComponent(p.id));
    map.current.setView(coord(p), Math.max(5, map.current.getZoom()), {
      animate: false,
    });
    if (innerWidth <= 720)
      map.current.panBy([0, Math.min(135, innerHeight * 0.18)], {
        animate: false,
      });
  }
  function close() {
    S(null);
    history.replaceState(null, "", location.pathname);
  }
  useEffect(() => {
    const m = (map.current = L.map(box.current, {
      crs: L.CRS.Simple,
      minZoom: 0,
      maxZoom: 7,
      attributionControl: false,
      zoomControl: false,
      maxBounds: [
        [-950, 0],
        [0, 850],
      ],
      zoomSnap: 0.5,
    }).fitBounds(bounds));
    if (initial) select(initial);
    m.on("click", close);
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(box.current);
    return () => {
      ro.disconnect();
      m.remove();
    };
  }, []);
  useEffect(() => {
    const m = map.current,
      opts = { tileSize: 256, noWrap: true, bounds, maxZoom: 7 };
    const low = L.tileLayer("/base/" + mode + "-{z}-{y}-{x}.webp", {
      ...opts,
      maxNativeZoom: 2,
    }).addTo(m);
    const hi = L.tileLayer(base + "tiles/" + mode + "/{z}/{z},{y},{x}.webp", {
      ...opts,
      minZoom: 3,
      maxNativeZoom: 5,
      zIndex: 3,
    }).addTo(m);
    return () => {
      low.remove();
      hi.remove();
    };
  }, [mode]);
  useEffect(() => {
    const group = new MarkerClusterGroup({
      maxClusterRadius: 43,
      showCoverageOnHover: false,
      animate: false,
      iconCreateFunction: (c) =>
        L.divIcon({
          className: "bubble",
          html: String(c.getChildCount()),
          iconSize: [41, 41],
        }),
    });
    group.addLayers(
      filtered.map((p) => {
        const [title, color, icon] = cats[p.k];
        const el = document.createElement("div");
        el.textContent = done.has(p.id) ? "✓" : icon;
        el.style.background = done.has(p.id) ? "#4ccca0" : color;
        return L.marker(coord(p), {
          title: p.title,
          icon: L.divIcon({ html: el, className: "dot", iconSize: [32, 32] }),
        }).on("click", () => select(p));
      }),
    );
    group.addTo(map.current);
    return () => group.remove();
  }, [filtered]);
  useEffect(() => {
    if (!sel) return;
    const ring = L.circleMarker(coord(sel), {
      radius: 24,
      color: "#ff538e",
      weight: 4,
      fillOpacity: 0.12,
      interactive: false,
      pane: "tooltipPane",
    }).addTo(map.current);
    return () => ring.remove();
  }, [sel]);
  function save(next) {
    D(next);
    try {
      localStorage.setItem(storeKey, JSON.stringify([...next]));
    } catch {
      alert("No se pudo guardar. Descarga una copia del progreso.");
    }
  }
  function toggle(id) {
    let next = new Set(done);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    save(next);
    if (hide) close();
  }
  function reset() {
    Q("");
    R(50);
    close();
  }
  function cards() {
    reset();
    T(true);
    A(["card"]);
    O(true);
  }
  const listing = list || !!q;
  return (
    <main>
      {open && (
        <aside>
          <header>
            <i>
              <TreePalm size={32} />
            </i>
            <em>
              VICE<span>ATLAS</span>
            </em>
            <button aria-label="Cerrar panel" onClick={() => O(false)}>
              <ChevronLeft />
            </button>
          </header>
          <section key={listing ? "list" : "cats"}>
            <h1>
              Mapa de Leonida <span>VI</span>
            </h1>
            <label>
              <Search size={18} />
              <input
                value={q}
                placeholder="Buscar en todo el mapa"
                onChange={(e) => {
                  Q(e.target.value);
                  R(50);
                  close();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && filtered.length) select(filtered[0]);
                }}
              />
              {q && (
                <button onClick={reset}>
                  <X size={16} />
                </button>
              )}
            </label>
            <button className="album" onClick={cards}>
              <GalleryVerticalEnd size={18} />
              Álbum de cartas
              <small>
                {items.filter((p) => p.k === "card" && done.has(p.id)).length} /{" "}
                {counts.card}
              </small>
            </button>
            <div className="heading">
              {listing ? filtered.length + " resultados" : "Categorías"}
              <button
                onClick={() => {
                  reset();
                  T(!listing);
                }}
              >
                {listing ? "Ver categorías" : "Ver lista"}
              </button>
            </div>
            {listing ? (
              <>
                {filtered.slice(0, limit).map((p) => (
                  <button
                    className="entry"
                    key={p.id}
                    onClick={() => select(p)}
                  >
                    <span>
                      {done.has(p.id) ? "✓ " : ""}#{number(p)} ·{" "}
                      {p.zone || cats[p.k][0]}
                    </span>
                    {p.title}
                  </button>
                ))}
                {limit < filtered.length && (
                  <button className="album" onClick={() => R(limit + 50)}>
                    Ver más
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  className="all"
                  onClick={() => {
                    close();
                    A(active.length ? [] : keys);
                  }}
                >
                  {active.length ? "Ocultar todo" : "Mostrar todo"}
                </button>
                {keys.map((k) => (
                  <button
                    key={k}
                    className="row"
                    aria-pressed={active.includes(k)}
                    style={{ "--c": cats[k][1] }}
                    onClick={() => {
                      close();
                      A(
                        active.includes(k)
                          ? active.filter((t) => t !== k)
                          : [...active, k],
                      );
                    }}
                  >
                    <b>{cats[k][2]}</b>
                    {cats[k][0]}
                    <small>{counts[k]}</small>
                    <u>{active.includes(k) && <Check size={14} />}</u>
                  </button>
                ))}
              </>
            )}
          </section>
          <footer>
            <strong>
              <Trophy size={18} color="#ff5897" />
              Mi progreso
              <small>
                {done.size} / {items.length}
              </small>
            </strong>
            <div>
              <div style={{ width: (100 * done.size) / items.length + "%" }} />
            </div>
            <strong>
              <button
                onClick={() => {
                  H(!hide);
                  close();
                }}
              >
                {hide ? <Eye /> : <EyeOff />}
                {hide ? "Ver encontrados" : "Solo pendientes"}
              </button>
              <a
                aria-label="Descargar progreso"
                title="Descargar progreso"
                download="ViceAtlas.json"
                href={
                  "data:application/json;charset=utf-8," +
                  encodeURIComponent(JSON.stringify([...done]))
                }
              >
                <Download size={18} />
              </a>
              <button
                title="Importar progreso"
                onClick={() => file.current.click()}
              >
                <Upload size={18} />
              </button>
            </strong>
            <input
              hidden
              ref={file}
              type="file"
              accept=".json"
              onChange={async (e) => {
                const f = e.target.files[0];
                if (!f) return;
                e.target.value = "";
                try {
                  const a = JSON.parse(await f.text());
                  if (!Array.isArray(a) || !a.every((i) => valid.has(i)))
                    throw Error();
                  save(new Set([...done, ...a]));
                } catch {
                  alert("Selecciona una copia de progreso de ViceAtlas.");
                }
              }}
            />
          </footer>
        </aside>
      )}
      <article>
        <div ref={box} className={"map " + mode} />
        {!open && (
          <button
            className="float menu"
            aria-label="Abrir panel"
            onClick={() => O(true)}
          >
            <Menu />
          </button>
        )}
        <nav>
          <button onClick={cards}>
            <GalleryVerticalEnd />
            Cartas
          </button>
          <button onClick={() => B(mode === "night" ? "day" : "night")}>
            {mode === "night" ? <Sun /> : <Moon />}
            {mode === "night" ? "Día" : "Noche"}
          </button>
        </nav>
        <div className="tools">
          {document.fullscreenEnabled && (
            <button
              title="Pantalla completa"
              onClick={() =>
                document.fullscreenElement
                  ? document.exitFullscreen()
                  : document.documentElement.requestFullscreen()
              }
            >
              <Maximize />
            </button>
          )}
          <button
            title="Centrar Leonida"
            onClick={() => {
              close();
              map.current.fitBounds(bounds);
            }}
          >
            <LocateFixed />
          </button>
          <button title="Acercar" onClick={() => map.current.zoomIn()}>
            <Plus />
          </button>
          <button title="Alejar" onClick={() => map.current.zoomOut()}>
            <Minus />
          </button>
        </div>
        {sel && (
          <div className="float card" key={sel.id}>
            <button aria-label="Cerrar" onClick={close}>
              <X />
            </button>
            <span>
              {cats[sel.k][0]} #{number(sel)}
            </span>
            <h3>{sel.title}</h3>
            {sel.photo && (
              <a href={base + sel.photo} target="_blank" rel="noreferrer">
                <img
                  src={base + sel.photo}
                  alt="Captura de la ubicación"
                  onError={(e) => (e.target.hidden = true)}
                />
              </a>
            )}
            <strong>
              {sel.zone} · X {sel.x} · Y {sel.y}
            </strong>
            {sel.hint && <p>{sel.hint}</p>}
            <a
              href={base + "l/" + sel.id + "/"}
              target="_blank"
              rel="noreferrer"
            >
              Ficha comunitaria ↗
            </a>
            <button onClick={() => toggle(sel.id)}>
              <Check />
              {done.has(sel.id) ? "Desmarcar" : "Marcar como encontrado"}
            </button>
          </div>
        )}
        <div className="source">
          Adaptación de{" "}
          <a
            href="https://github.com/fbritoferreira/gta6"
            target="_blank"
            rel="noreferrer"
          >
            Open GTA 6 Map
          </a>{" "}
          · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>{" "}
          · <a href="https://leafletjs.com">Leaflet</a>
        </div>
      </article>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
