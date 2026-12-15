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
import map from "./map.png";
const types = [
  [
    "Misiones",
    Star,
    "#ff518f",
    "Primera parada|Golpe en el puerto|Noche de neón|La entrega|Negocios en la bahía",
    40,
    36,
    54,
    60,
    74,
    43,
    22,
    62,
    57,
    20,
  ],
  [
    "Lugares de interés",
    Camera,
    "#36d4ef",
    "Aeropuerto internacional|Faro de Ocean Beach|Mirador de la bahía|Estadio de Vice City|Reserva natural|Museo de arte",
    18,
    43,
    70,
    77,
    62,
    36,
    32,
    22,
    9,
    28,
    46,
    45,
  ],
  [
    "Coleccionables",
    Diamond,
    "#ac83ff",
    "Diamante del canal|Tesoro del muelle|Alijo del oeste|Joya de la playa|Paquete perdido|Tesoro de los cayos",
    26,
    31,
    62,
    66,
    12,
    57,
    80,
    22,
    38,
    73,
    55,
    93,
  ],
  [
    "Vehículos",
    Car,
    "#ff974d",
    "Garaje del centro|Alquiler de deportivos|Taller de Little Havana|Marina del norte|Garaje sur",
    35,
    48,
    73,
    57,
    24,
    77,
    48,
    11,
    36,
    87,
  ],
  [
    "Propiedades",
    House,
    "#39dfac",
    "Villa de Star Island|Apartamento de lujo|Casa del lago|Ático de Downtown|Villa del canal",
    65,
    26,
    77,
    34,
    15,
    70,
    44,
    53,
    27,
    15,
  ],
  [
    "Tiendas",
    ShoppingBag,
    "#ffcc51",
    "Boutique Ocean Drive|Mercado latino|Centro comercial|Tienda del aeropuerto",
    71,
    66,
    32,
    58,
    46,
    26,
    25,
    49,
  ],
  [
    "Actividades",
    Flag,
    "#608fff",
    "Circuito urbano|Carrera costera|Ruta por los humedales|Regata de la bahía",
    37,
    13,
    67,
    84,
    6,
    46,
    56,
    49,
  ],
  [
    "Restaurantes",
    Utensils,
    "#ff7166",
    "Café Cubano|Terraza del mar|Diner del norte|Bar del puerto",
    39,
    64,
    75,
    15,
    17,
    22,
    48,
    66,
  ],
];
const points = types.flatMap(([cat, I, c, n, ...xy], t) =>
  n
    .split("|")
    .map((name, i) => ({ name, I, c, t, cat, x: xy[i * 2], y: xy[i * 2 + 1] })),
);
const all = types.map((_, i) => i);
const labels = [
  ["VICE CITY", 43, 41],
  ["Vice Beach", 76, 50],
  ["Little Havana", 26, 55],
  ["Port VC", 54, 64],
  ["Ocean Beach", 70, 72],
  ["Star Island", 63, 30],
  ["Little Haiti", 34, 29],
  ["Viceport", 35, 81],
  ["Venetian Islands", 59, 16],
];
const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
function App() {
  const [open, O] = state(innerWidth > 720),
    [active, A] = state(all),
    [q, Q] = state(""),
    [sel, S] = state(null),
    [done, D] = state(JSON.parse(localStorage.viceDone || "[]")),
    [hide, H] = state(false),
    [layer, L] = state(false),
    [dark, B] = state(false),
    [names, N] = state(true),
    [full, F] = state(false),
    [info, M] = state(false);
  const box = useRef(),
    drag = useRef(),
    [size, R] = state([0, 0]),
    [[z, x, y], V] = state([1, 0, 0]);
  useEffect(() => {
    let r = new ResizeObserver(([{ contentRect: b }]) =>
      R([b.width, b.height]),
    );
    r.observe(box.current);
    document.onfullscreenchange = () => F(!!document.fullscreenElement);
    return () => r.disconnect();
  }, []);
  const [w, h] = size,
    d = Math.max(w, h) * z,
    clip = (n, a) => Math.max(-a, Math.min(n, a)),
    dx = clip(x, (d - w) / 2),
    dy = clip(y, (d - h) / 2);
  const zoom = (k) => {
    let a = Math.max(1, Math.min(5, z * k));
    V([a, (dx * a) / z, (dy * a) / z]);
  };
  const results = points.filter((p) =>
    norm(p.name + " " + p.cat).includes(norm(q.trim())),
  );
  const toggle = (list, item) =>
    list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
  function focus(p) {
    S(p);
    Q("");
    A([...new Set([...active, p.t])]);
    H(false);
    if (innerWidth <= 720) O(false);
    V([
      1.65,
      (50 - p.x) * Math.max(w, h) * 0.0165,
      (50 - p.y) * Math.max(w, h) * 0.0165,
    ]);
  }
  return (
    <main>
      {open && (
        <aside>
          <header>
            <i>
              <TreePalm size={34} strokeWidth={2.5} />
            </i>
            <em>
              VICE<span>ATLAS</span>
            </em>
            <button aria-label="Cerrar panel" onClick={() => O(false)}>
              <ChevronLeft />
            </button>
          </header>
          <section>
            <h1>
              Mapa de GTA <span>VI</span>
            </h1>
            <label>
              <Search size={19} />
              <input
                placeholder="Buscar ubicaciones..."
                value={q}
                onChange={(e) => Q(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && results.length) focus(results[0]);
                }}
              />
              {q && (
                <button onClick={() => Q("")}>
                  <X size={16} />
                </button>
              )}
            </label>
            <div className="heading">
              {q ? "Resultados" : "Categorías"}
              <button
                onClick={() => {
                  A(active.length ? [] : all);
                  S(null);
                  Q("");
                }}
              >
                {active.length ? "Ocultar todo" : "Mostrar todo"}
              </button>
            </div>
            {q && !results.length && "Sin coincidencias"}
            {q
              ? results.map((p) => (
                  <button className="row" key={p.name} onClick={() => focus(p)}>
                    <p.I color={p.c} />
                    {p.name}
                  </button>
                ))
              : types.map(([cat, I, c, n], i) => (
                  <button
                    key={cat}
                    aria-pressed={active.includes(i)}
                    className="row"
                    style={{ "--c": c }}
                    onClick={() => {
                      A(toggle(active, i));
                      S(null);
                    }}
                  >
                    <b>
                      <I size={18} />
                    </b>
                    {cat}
                    <small>{n.split("|").length}</small>
                    <u>
                      {active.includes(i) && (
                        <Check size={13} strokeWidth={3} />
                      )}
                    </u>
                  </button>
                ))}
          </section>
          <footer>
            <strong>
              <Trophy size={18} color="#ff5999" />
              Mi progreso
              <small>
                {done.length} / {points.length}
              </small>
            </strong>
            <div>
              <div
                style={{ width: (100 * done.length) / points.length + "%" }}
              />
            </div>
            <button
              onClick={() => {
                H(!hide);
                S(null);
              }}
            >
              {hide ? <Eye /> : <EyeOff />}
              {hide ? "Mostrar encontrados" : "Ocultar encontrados"}
            </button>
          </footer>
        </aside>
      )}
      <article ref={box} onWheel={(e) => zoom(e.deltaY < 0 ? 1.16 : 1 / 1.16)}>
        <div
          className="surface"
          onPointerDown={(e) => {
            if (e.target.closest("button")) return;
            drag.current = [e.clientX, e.clientY, dx, dy];
            e.currentTarget.setPointerCapture(e.pointerId);
            S(null);
            L(false);
            M(false);
          }}
          onPointerMove={(e) => {
            if (drag.current) {
              let [a, b, c, f] = drag.current;
              V([z, c + e.clientX - a, f + e.clientY - b]);
            }
          }}
          onLostPointerCapture={() => (drag.current = null)}
        >
          <div
            className="world"
            style={{
              width: d,
              height: d,
              left: (w - d) / 2 + dx,
              top: (h - d) / 2 + dy,
            }}
          >
            <img draggable={false} className={dark ? "dark" : ""} src={map} />
            {names &&
              labels.map(([n, a, b], i) => (
                <div
                  key={n}
                  className={"place " + (!i ? "city" : "")}
                  style={{ left: a + "%", top: b + "%" }}
                >
                  {n}
                </div>
              ))}
            {points
              .filter(
                (p) =>
                  active.includes(p.t) && (!hide || !done.includes(p.name)),
              )
              .map(({ name, I, c, x, y, ...rest }) => (
                <button
                  key={name}
                  title={name}
                  aria-label={name}
                  className={"pin " + (sel?.name === name ? "selected" : "")}
                  style={{
                    left: x + "%",
                    top: y + "%",
                    background: done.includes(name) ? "#414756" : c,
                  }}
                  onClick={() => S({ name, I, c, x, y, ...rest })}
                >
                  {done.includes(name) ? (
                    <Check />
                  ) : (
                    <I size={17} strokeWidth={2.5} />
                  )}
                </button>
              ))}
          </div>
        </div>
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
          <button onClick={() => L(!layer)}>
            <Layers />
            {dark ? "Nocturno" : "Satélite"}
            <ChevronDown size={15} />
          </button>
          <button
            aria-label="Pantalla completa"
            onClick={() =>
              full
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen()
            }
          >
            {full ? <Minimize /> : <Maximize />}
          </button>
        </nav>
        {layer && (
          <div className="float layers">
            <button onClick={() => B(!dark)}>
              {dark ? "Satélite" : "Nocturno"}
            </button>
            <button onClick={() => N(!names)}>
              {names ? "Ocultar" : "Mostrar"} nombres
            </button>
          </div>
        )}
        <div className="tools">
          <button
            title="Centrar mapa"
            onClick={() => {
              V([1, 0, 0]);
              S(null);
            }}
          >
            <LocateFixed />
          </button>
          <button title="Acercar" onClick={() => zoom(1.3)}>
            <Plus />
          </button>
          <button title="Alejar" onClick={() => zoom(1 / 1.3)}>
            <Minus />
          </button>
        </div>
        <button className="about" onClick={() => M(!info)}>
          <Info size={14} />
          Mapa no oficial
        </button>
        {info && (
          <div className="float note">
            Proyecto de fans. El mapa y las {points.length} ubicaciones son
            ilustrativos y no representan datos confirmados de GTA VI.
          </div>
        )}
        {sel && (
          <div className="float card">
            <button aria-label="Cerrar" onClick={() => S(null)}>
              <X />
            </button>
            <span style={{ color: sel.c }}>{sel.cat}</span>
            <h3>{sel.name}</h3>
            <button
              onClick={() => {
                let a = toggle(done, sel.name);
                D(a);
                localStorage.viceDone = JSON.stringify(a);
                if (hide) S(null);
              }}
            >
              <Check />
              {done.includes(sel.name)
                ? "Desmarcar encontrado"
                : "Marcar como encontrado"}
            </button>
          </div>
        )}
      </article>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
