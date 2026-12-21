import Backups, { useBackups } from "./Backups";
import Device from "./Device";
import { CloudDownload } from "lucide-react";
import streets from "./streets.json";
import Install from "./Install";
import "leaflet/dist/leaflet.css";
import React, { useState as state, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  TreePalm,
  Search,
  Car,
  Maximize,
  Plus,
  Minus,
  LocateFixed,
  X,
  Check,
  Menu,
  ChevronDown,
  Eye,
  EyeOff,
  Trophy,
} from "lucide-react";
import "@fontsource-variable/inter";
import "@fontsource/barlow-condensed/800-italic.css";
import "@fontsource/barlow-condensed/700.css";
import "./style.css";
import Guide from "./Guide";
import Historia from "./Historia";
import { useSync } from "./sync";
import { usePlan, useDetail } from "./layers";
import { Planner } from "./Planner";
import { Heart, Route, Trash2, Pencil } from "lucide-react";
const personKey = "viceAtlas.personal";

import areas from "./areas.json";
import { Map as MapIcon, PawPrint } from "lucide-react";
const trackingKey = "viceAtlas.guide.v1";

import towns from "./towns.json";
import { groups, counties } from "./groups.mjs";
import { MapPinned, ListFilter, RotateCcw } from "lucide-react";
import L from "leaflet";
import { usePins } from "./pins";
// El catálogo (2,5 MB) va como JSON aparte, no dentro del JS.
const { cats, items: seed } = await fetch(
  import.meta.env.BASE_URL + "catalog.json",
)
  .then((r) => {
    if (!r.ok) throw Error(r.status);
    return r.json();
  })
  .catch((e) => {
    const box = document.querySelector(".splash p");
    if (box)
      box.textContent =
        "No se pudo cargar el catálogo. Comprueba la conexión y recarga la página.";
    document.querySelector(".splash")?.classList.add("failed");
    throw e;
  });
import { current } from "./refresh.mjs";
const items = await current(seed, cats);
import { GalleryVerticalEnd, Sun, Moon, Download, Upload } from "lucide-react";
import Randy from "./Randy";
import { catalog, wiki } from "./randy.mjs";
import Book, { buildBook, Chapter, sections, gate } from "./Book";
const book = buildBook(items);
const models = catalog(items);
const rPoints = models.flatMap((m) => m.spots);
const allLocations = [...items, ...rPoints, ...book.points];
const keys = ["card", ...Object.keys(cats).filter((k) => k !== "card")];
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
const canonical = (id) => (id === "safehouse-007" ? "garage-016" : id);
const remap = (ids) => [...new Set(ids.map(canonical))];
const remapPersonal = (p) => ({
  ...p,
  favs: remap(p.favs),
  route: remap(p.route),
});
const params = new URLSearchParams(location.search);
const link = canonical(params.get("id"));
const roadPlaces = Object.entries(streets).map(([name, [x, y]]) => ({
  name,
  x,
  y,
  street: true,
}));
const focusTown = [...towns, ...roadPlaces].find(
  (t) => norm(t.name) === norm(params.get("zona") || ""),
);
const initial = allLocations.find((p) => p.id === link);
const openRandy = params.get("lista") === "randy";
const routeIds = new Set(allLocations.map((p) => p.id));
import { indexAreas } from "./districts.mjs";
import cities from "./cities.json";
const cityAt = indexAreas(cities),
  countyAt = indexAreas(areas);
const searchPoints = [...items, ...book.points];
for (const [, rows] of book.contacts)
  for (const row of rows) if (row.p) row.p.chapter = row.ch;
for (const p of searchPoints) {
  const county = countyAt(p.x, p.y),
    city = cityAt(p.x, p.y);
  p.county = county;
  p.city = city === "Sin asignar" ? "" : city;
  p.zone ||= p.city || "Leonida";
  p.title = p.title
    .replace(/ card$/, " · carta")
    .replace(/^Ahol Street Art:/, "Arte urbano de Ahol ·");
  p.hint = p.hint
    ?.replace("Unlocked: Chapter", "Se desbloquea en el capítulo")
    .replace("A member reports the code", "Código comunicado por la comunidad");
  p.search = norm(
    [
      p.id,
      p.zone,
      p.city,
      p.county,
      p.title,
      cats[p.k][0],
      p.hint,
      p.hint?.includes("$") ? "recompensa premio pago" : "",
    ].join(" "),
  );
}
const regionsLookup = { ...cities, ...areas, "Sin asignar": true };
const issueLink = (p) =>
  "https://github.com/HackingByJT/viceatlas/issues/new?" +
  new URLSearchParams({
    title: "Revisar ubicación · " + p.title,
    body: [
      p.id,
      location.origin + location.pathname + "?id=" + encodeURIComponent(p.id),
      "",
      "Indica la versión, plataforma y corrección sugerida. Evita incluir claves privadas o datos de tu cuenta.",
    ].join("\n"),
  });
const section = sections.findIndex(
  (s) => s.toLowerCase() === params.get("guia"),
);
function App() {
  const dialog = useRef();
  const [page, setPage] = state(
    section >= 0 ? section : initial?.id.startsWith("mis-") ? 3 : 2,
  );
  const [subset, setSubset] = state(initial?.source ? [initial] : []);
  const [chapter, changeChapter] = state(
    () => Number(localStorage.getItem("chapter")) || 0,
  );
  function setChapter(n) {
    localStorage.setItem("chapter", n);
    changeChapter(n);
    setSubset([]);
    close();
    if (tab === 9 && n && n < 3) switchTab(0);
  }
  function go(i) {
    switchTab(10);
    setSubset([]);
    setPage(i);
    O(true);
    history.replaceState(null, "", "?guia=" + sections[i].toLowerCase());
  }
  function show(p, a) {
    setSubset(a);
    if (markerSize === "off") {
      setMarkerSize("small");
      localStorage.setItem("atlas-size", "small");
    }
    select(p);
  }
  function tick(id) {
    const next = { ...tracks, [id]: !tracks[id] };
    if (id.startsWith("album-")) {
      const key = "Colecciones de cartas completas (de 18)";
      const tally = (data) =>
        book.sets.filter(([, rows]) => rows.every((p) => data[p.id])).length;
      if (
        !tracks[key] ||
        tracks[key] === tally(tracks) ||
        tally(next) > tracks[key]
      )
        next[key] = Math.min(15, tally(next));
    }
    record(next);
  }

  const box = useRef(),
    shown = useRef(),
    map = useRef(),
    file = useRef();
  const [model, setModel] = state(
    initial?.model ||
      (openRandy && models[Number(params.get("modelo")) - 1]?.model) ||
      0,
  );
  const [open, O] = state(
      section >= 0 || (openRandy && !model) || innerWidth > 720,
    ),
    [mode, B] = state("day"),
    [active, A] = state([initial?.k || "card"]),
    [q, Q] = state(""),
    [hide, H] = state(false),
    [sel, S] = state(initial),
    [limit, R] = state(50),
    [list, T] = state(false);
  const [expanded, E] = state([]),
    [names, N] = state(true),
    [tab, Tab] = state(
      openRandy || initial?.model
        ? 9
        : section >= 0 || initial?.source
          ? 10
          : 0,
    ),
    [only, Only] = state(false);
  const [tracks, setTracks] = state(() => {
    try {
      return JSON.parse(localStorage.getItem(trackingKey)) || {};
    } catch {
      return {};
    }
  });
  const [markerSize, setMarkerSize] = state(
    () => localStorage.getItem("atlas-size") || "small",
  );
  const [borders, setBorders] = state(false),
    [wild, W] = state(null);
  function record(obj) {
    setTracks(obj);
    try {
      localStorage.setItem(trackingKey, JSON.stringify(obj));
    } catch {
      alert("Guarda una copia del progreso antes de salir.");
    }
  }
  function showAnimal(key, name) {
    close();
    W({ key, name });
    if (innerWidth <= 720) O(false);
  }
  const [done, D] = state(() => {
    try {
      return new Set(
        JSON.parse(localStorage.getItem(storeKey) || "[]")
          .map(canonical)
          .filter((x) => valid.has(x)),
      );
    } catch {
      return new Set();
    }
  });
  const [personal, setPersonal] = state(() => {
    try {
      return (
        (localStorage.getItem(personKey)
          ? remapPersonal(JSON.parse(localStorage.getItem(personKey)))
          : null) || {
          pins: [],
          favs: [],
          route: [],
        }
      );
    } catch {
      return { pins: [], favs: [], route: [] };
    }
  });
  const [placing, place] = state(""),
    [pin, editPin] = state(null);
  function edit(p) {
    close();
    editPin(p);
    if (innerWidth <= 720) O(false);
  }
  function change(delta) {
    const value = { ...personal, ...delta };
    setPersonal(value);
    localStorage.setItem(personKey, JSON.stringify(value));
  }
  const restore = (next, guide, mine) => {
    save(new Set([...next].map(canonical).filter((id) => valid.has(id))));
    record(guide);
    change(remapPersonal(mine));
  };
  useBackups(done, tracks, personal);
  const [status, retry] = useSync(done, tracks, personal, restore);
  const [stops, favs] = React.useMemo(() => {
    const ids = new Map(
      [...allLocations, ...personal.pins].map((p) => [p.id, p]),
    );
    const lookup = (ks) => ks.map((k) => ids.get(k)).filter(Boolean);
    return [lookup(personal.route), lookup(personal.favs)];
  }, [personal]);
  function add(p) {
    if (!personal.route.includes(p.id))
      change({ route: [...personal.route, p.id] });
  }
  function favorite(p) {
    const ids = personal.favs;
    change({
      favs: ids.includes(p.id) ? ids.filter((i) => i !== p.id) : [...ids, p.id],
    });
  }
  function remove(p) {
    if (!p.personal) return favorite(p);
    if (confirm("¿Eliminar el marcador y quitarlo de la ruta?")) {
      change({
        pins: personal.pins.filter((i) => i.id !== p.id),
        route: personal.route.filter((i) => i !== p.id),
      });
      editPin(null);
    }
  }
  function fit() {
    O(innerWidth > 720);
    close();
    map.current.fitBounds(stops.map(coord), { padding: [45, 95], maxZoom: 6 });
  }
  function start(name) {
    W(null);
    close();
    place(name);
    O(false);
  }
  const places = q.trim()
    ? [...towns, ...roadPlaces]
        .filter((t) => norm(t.name).includes(norm(q.trim())))
        .slice(0, 4)
    : [];
  function jumpTo(t) {
    reset();
    T(false);
    Tab(0);
    O(innerWidth > 720);
    map.current.setView(coord(t), 6, { animate: false });
    history.replaceState(null, "", "?zona=" + encodeURIComponent(t.name));
  }
  const regionName = Object.hasOwn(regionsLookup, q) ? q : null;
  const terms = norm(q.trim()).split(/\s+/);
  const filtered = React.useMemo(
    () =>
      tab === 10 && subset.length
        ? subset
        : tab === 9
          ? model
            ? models[model - 1].spots
            : models.map((m) => m.spots[0])
          : (q.trim() ? searchPoints : items).filter(
              (p) =>
                (!chapter || (p.chapter ?? gate(p)) <= chapter) &&
                (!hide || !(p.source ? tracks[p.id] : done.has(p.id))) &&
                (q.trim()
                  ? regionName
                    ? !p.source &&
                      (p.county === regionName || p.city === regionName)
                    : terms.every((s) => p.search.includes(s))
                  : active.includes(p.k)),
            ),
    [q, active, hide, done, model, tab, chapter, subset, tracks],
  );
  function select(p) {
    editPin(null);
    if (p.personal) {
      map.current.setView(coord(p), 5);
      edit(p);
      return;
    }
    if (p.model) {
      W(null);
      setModel(p.model);
      Tab(9);
      T(false);
      Q("");
      if (markerSize === "off") {
        setMarkerSize("small");
        localStorage.setItem("atlas-size", "small");
      }
    }
    S(p);
    if (innerWidth <= 720) O(false);
    history.replaceState(null, "", "?id=" + encodeURIComponent(p.id));
    map.current.setView(
      coord(p),
      p.model ? 6 : Math.max(5, map.current.getZoom()),
      {
        animate: false,
      },
    );
    if (innerWidth <= 720)
      map.current.panBy([0, Math.min(135, innerHeight * 0.18)], {
        animate: false,
      });
  }
  function close() {
    editPin(null);
    S(null);
    history.replaceState(null, "", location.pathname);
  }
  useEffect(() => {
    const m = (map.current = L.map(box.current, {
      crs: L.CRS.Simple,
      minZoom: 0,
      maxZoom: 8,
      attributionControl: false,
      zoomControl: false,
      // Margen de océano alrededor del mapa, sin perderse fuera de Leonida.
      maxBounds: [
        [-875, 76],
        [-117, 731],
      ],
      maxBoundsViscosity: 0.8,
      zoomSnap: 0.5,
      zoomAnimation: innerWidth > 720,
      markerZoomAnimation: false,
    }).fitBounds(bounds));
    function rescale() {
      const z = m.getZoom(),
        unit = 32 / 2 ** z,
        bar = 100 * unit;
      const n = 10 ** Math.floor(Math.log10(bar)),
        meters = n * ([5, 2, 1].find((v) => n * v <= bar) || 1);
      m.getContainer().style.setProperty(
        "--zoom-scale",
        Math.min(1, 0.64 + z * 0.075),
      );
      const scale = m.getContainer().parentNode.querySelector(".distance");
      if (scale) {
        scale.style.width = meters / unit + "px";
        scale.textContent =
          meters >= 1000 ? meters / 1000 + " km" : meters + " m";
      }
    }
    m.on("zoomend", rescale);
    rescale();
    if (initial) select(initial);
    else if (openRandy && model)
      m.fitBounds(models[model - 1].spots.map(coord), {
        padding: [50, 90],
        maxZoom: 6,
      });
    else if (focusTown) m.setView(coord(focusTown), 6, { animate: false });
    m.on("click", close);
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(box.current);
    return () => {
      ro.disconnect();
      m.remove();
    };
  }, []);
  useEffect(() => {
    const m = map.current;
    // Imagen única del mapa en alta resolución (11.784 x 13.800 px, muy por
    // encima de FHD), generada uniendo las teselas de zoom 4 del proyecto
    // Open GTA 6 Map (CC BY 4.0) con realce de nitidez. Sustituye a las
    // teselas sueltas: sin cuadros borrosos esperando carga ni costuras.
    // La imagen completa son 162 megapíxeles (~650 MB decodificada): en el
    // teléfono eso congela el mapa al cambiar de categoría. En vista
    // general se usa la mitad (40 MP) y la completa solo al acercar.
    const src = (half) =>
      import.meta.env.BASE_URL + "map-" + mode + (half ? "-half" : "") + ".webp";
    let half = m.getZoom() < 3.5;
    // Fundido entre día y noche: la imagen anterior sigue visible hasta que
    // la nueva termina de cargar, sin destello del color del agua.
    const prev = shown.current;
    const image = L.imageOverlay(
      src(half),
      [
        [-775, 176],
        [-200, 667],
      ],
      { interactive: false, className: "mapImage", opacity: 0 },
    ).addTo(m);
    if (!prev) shown.current = image;
    const reveal = () => {
      if (!m.hasLayer(image)) return;
      image.setOpacity(1);
      if (prev && shown.current === prev) {
        shown.current = image;
        setTimeout(() => prev.remove(), 600);
      }
    };
    image.once("load", reveal);
    image.once("error", reveal);
    const swap = () => {
      const want = m.getZoom() < 3.5;
      if (want !== half) {
        half = want;
        image.setUrl(src(half));
      }
    };
    m.on("zoomend", swap);
    return () => {
      m.off("zoomend", swap);
      // Si aún no se ha mostrado, se descarta; si es la visible, se queda
      // debajo hasta que cargue la siguiente.
      if (shown.current !== image) image.remove();
    };
  }, [mode]);
  useEffect(() => {
    if (!names) return;
    const m = map.current;
    const layer = L.layerGroup().addTo(m);
    function draw() {
      layer.clearLayers();
      const occupied = [];
      const viewport = m.getBounds().pad(0.25);
      const places =
        m.getZoom() >= 5.5
          ? items.filter(
              (p) =>
                ["building", "food", "bar"].includes(p.k) &&
                viewport.contains(coord(p)),
            )
          : [];
      for (const a of [...counties, ...towns, ...places]) {
        if (!viewport.contains(coord(a))) continue;
        // En la vista general solo condados: los rótulos de pueblos tapan
        // los canales estrechos y las islas parecen pegadas a tierra firme.
        if (
          (a.min || 0) > m.getZoom() ||
          (a.county && m.getZoom() > 3) ||
          (!a.county && m.getZoom() < 1.5)
        )
          continue;
        const { x, y } = m.latLngToLayerPoint(coord(a));
        const width = (a.name || a.title).length * (a.county ? 7 : 6) + 10;
        if (
          occupied.some(
            (b) =>
              Math.abs(b.y - y) < 21 &&
              Math.abs(b.x - x) < (b.width + width) / 2,
          )
        )
          continue;
        occupied.push({ x, y, width });
        L.marker(coord(a), {
          interactive: false,
          keyboard: false,
          pane: "tooltipPane",
          icon: L.divIcon({
            className: "geo " + (a.county ? "county" : ""),
            html: a.name || a.title,
            iconSize: [width, 20],
          }),
        }).addTo(layer);
      }
    }
    draw();
    m.on("moveend", draw);
    return () => {
      m.off("moveend", draw);
      layer.remove();
    };
  }, [names]);
  useEffect(() => {
    if (!borders) return;
    const palette = ["#ffe66d", "#ff9cc8", "#5effde", "#ae9fff", "#ff9848"];
    const lines = L.layerGroup().addTo(map.current);
    Object.keys(areas)
      .sort()
      .forEach((key, i) =>
        L.geoJSON(areas[key], {
          coordsToLatLng: ([x, y]) => L.latLng(-y, x),
          interactive: false,
          style: {
            weight: 2,
            color: "#263042",
            dashArray: "6 4",
            fillColor: palette[i],
            fillOpacity: 0.16,
          },
        }).addTo(lines),
      );
    L.geoJSON(Object.values(cities), {
      coordsToLatLng: ([x, y]) => L.latLng(-y, x),
      interactive: false,
      style: { color: "#ffffff", weight: 1.3, fill: false, dashArray: "2 4" },
    }).addTo(lines);
    return () => {
      lines.remove();
    };
  }, [borders]);
  useEffect(() => {
    if (!wild) return;
    const m = map.current,
      ctrl = new AbortController(),
      layer = L.layerGroup().addTo(m);
    fetch(import.meta.env.BASE_URL + "fauna/" + wild.key + ".json", {
      signal: ctrl.signal,
    })
      .then((r) => r.json())
      .then((points) => {
        if (ctrl.signal.aborted) return;
        const renderer = L.canvas({ padding: 0.3 }).addTo(layer);
        points.forEach((point) =>
          L.circleMarker(point, {
            renderer,
            interactive: false,
            radius: 3,
            weight: 1,
            color: "#17252c",
            fillColor: "#53ffd1",
            fillOpacity: 0.95,
          }).addTo(layer),
        );
        m.fitBounds(L.latLngBounds(points), {
          padding: [40, 85],
          maxZoom: 5,
          animate: false,
        });
      })
      .catch(() => {
        if (!ctrl.signal.aborted) {
          alert("No se pudo cargar la fauna");
          W(null);
        }
      });
    return () => {
      ctrl.abort();
      layer.clearLayers();
      layer.remove();
    };
  }, [wild]);
  usePins(
    map,
    filtered,
    !!(wild || placing),
    markerSize,
    cats,
    done,
    tracks,
    select,
  );
  useEffect(() => {
    if (!sel) return;
    const ring = L.circleMarker(coord(sel), {
      radius: 15,
      color: "#ff538e",
      weight: 4,
      fillOpacity: 0.12,
      interactive: false,
      pane: "tooltipPane",
      className: "selRing",
    }).addTo(map.current);
    const wave = L.circleMarker(coord(sel), {
      radius: 15,
      color: "#ff538e",
      weight: 2,
      fill: false,
      interactive: false,
      pane: "tooltipPane",
      className: "selWave",
    }).addTo(map.current);
    return () => {
      ring.remove();
      wave.remove();
    };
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
    go(2);
  }
  function allCards() {
    W(null);
    reset();
    T(true);
    if (markerSize === "off") {
      setMarkerSize("small");
      localStorage.setItem("atlas-size", "small");
    }
    A(["card"]);
    Tab(1);
    O(true);
  }
  const listing = list || !!q;
  function switchTab(t) {
    if (t !== 3) W(null);
    reset();
    Tab(t);
    T(t === 1);
    Only(false);
  }
  const delivered = models
    .slice(0, 22)
    .filter((m) => tracks["randy:" + m.model]).length;
  function mark(n) {
    const key = "randy:" + n;
    record({ ...tracks, [key]: !tracks[key] });
  }
  function openBoard() {
    if (chapter && chapter < 3) {
      alert(
        "Randy se desbloquea en el capítulo 3. Cambia el filtro para ver su lista.",
      );
      return;
    }
    switchTab(9);
    O(true);
    history.replaceState(null, "", "?lista=randy");
  }
  function choose(n) {
    select(models[n - 1].spots[0]);
  }
  function nearby(p, delta) {
    const a = models[p.model - 1].spots;
    select(a[(p.index + delta + a.length) % a.length]);
  }
  function allSpots(n) {
    close();
    setModel(n);
    O(innerWidth > 720);
    map.current.fitBounds(models[n - 1].spots.map(coord), {
      padding: [50, 90],
      maxZoom: 6,
    });
    history.replaceState(null, "", "?lista=randy&modelo=" + n);
  }
  function flip(ks) {
    if (markerSize === "off") {
      setMarkerSize("small");
      localStorage.setItem("atlas-size", "small");
    }
    close();
    A((active) =>
      ks.every((k) => active.includes(k))
        ? active.filter((k) => !ks.includes(k))
        : [...new Set([...active, ...ks])],
    );
  }
  function view(ks) {
    if (markerSize === "off") {
      setMarkerSize("small");
      localStorage.setItem("atlas-size", "small");
    }
    switchTab(1);
    A(ks);
  }
  useDetail(map, mode, names);
  usePlan(
    map,
    stops,
    personal.pins,
    favs,
    select,
    edit,
    placing,
    ({ lat, lng }) => {
      const p = {
        x: +lng.toFixed(3),
        y: +(-lat).toFixed(3),
        id: "mine-" + crypto.randomUUID(),
        personal: true,
        title: placing,
      };
      change({ pins: [...personal.pins, p] });
      place("");
      edit(p);
    },
  );
  const { tally, counts, regions } = React.useMemo(() => {
    const tally = Object.fromEntries(keys.map((k) => [k, 0]));
    const counts = { ...tally },
      regions = {};
    for (const p of items)
      if (!chapter || gate(p) <= chapter) {
        counts[p.k]++;
        for (const name of [p.county, p.city].filter(Boolean)) {
          const r = (regions[name] ??= { total: 0, found: 0 });
          r.total++;
          if (done.has(p.id)) r.found++;
        }
        if (done.has(p.id)) tally[p.k]++;
      }
    return { tally, counts, regions };
  }, [chapter, done]);
  const total = (ks, data) => ks.reduce((n, k) => n + data[k], 0);
  const visibleGroups = groups.filter(
    ([n, i, ks]) => !only || ks.some((k) => active.includes(k)),
  );

  return (
    <main>
      <Device {...{ status, retry, dialog }} />
      {open && (
        <>
          <button
            className="shade"
            aria-label="Volver al mapa"
            onClick={() => O(false)}
          />
          <aside>
            <header>
              <i>
                <TreePalm size={32} />
              </i>
              <em>
                VICE<span>ATLAS</span>
              </em>
              <button
                className="device"
                aria-label="Descargas y sincronización"
                onClick={() => dialog.current.showModal()}
              >
                <CloudDownload size={21} />
              </button>
              <Install />
              <button aria-label="Cerrar panel" onClick={() => O(false)}>
                <X />
              </button>
            </header>
            <div className="top">
              <div className="tabs">
                {[
                  "Categorías",
                  "Lista",
                  "Progreso",
                  "Fauna",
                  "Trofeos",
                  "100 %",
                  "Mis lugares",
                  "Rutas",
                  "Glitches",
                  "Historia",
                ].map((n, i) => (
                  <button
                    key={n}
                    aria-pressed={listing ? i === 1 : tab === (i === 9 ? 11 : i)}
                    onClick={() => switchTab(i === 9 ? 11 : i)}
                  >
                    {n}
                  </button>
                ))}
              </div>
              {tab === 0 && !listing && (
                <div className="booknav">
                  <Chapter {...{ chapter, setChapter }} />
                  {(!chapter || chapter >= 3) && (
                    <button onClick={openBoard}>Randy · {delivered}/22</button>
                  )}
                  {sections.map((t, i) =>
                    chapter === 1 && i < 2 ? null : (
                      <button key={t} onClick={() => go(i)}>
                        {t}
                      </button>
                    ),
                  )}
                </div>
              )}
              {tab < 3 && (
                <label>
                  <Search size={18} />
                  <input
                    value={q}
                    placeholder="Lugares, calles, misiones, premios…"
                    onChange={(e) => {
                      Q(e.target.value);
                      R(50);
                      close();
                    }}
                    onKeyDown={(e) => {
                      if (
                        e.key === "Enter" &&
                        places.length &&
                        norm(places[0].name) === norm(q.trim())
                      )
                        jumpTo(places[0]);
                      else if (e.key === "Enter" && filtered.length)
                        select(filtered[0]);
                    }}
                  />
                  {q && (
                    <button onClick={reset}>
                      <X size={16} />
                    </button>
                  )}
                </label>
              )}
              {!listing && tab === 0 && (
                <div className="quick">
                  <button aria-pressed={only} onClick={() => Only(!only)}>
                    <ListFilter size={14} />
                    Activos
                  </button>
                  <button
                    aria-pressed={hide}
                    onClick={() => {
                      close();
                      H(!hide);
                    }}
                  >
                    {hide ? "Ver encontrados" : "Solo pendientes"}
                  </button>
                  <button
                    onClick={() => {
                      close();
                      A(active.length ? [] : keys);
                    }}
                  >
                    {active.length ? "Ocultar todo" : "Mostrar todo"}
                  </button>
                </div>
              )}
              {listing && (
                <div className="summary">
                  {filtered.length} resultados{" "}
                  <button onClick={() => switchTab(0)}>Ver categorías</button>
                </div>
              )}
            </div>
            <section key={listing ? "list" : tab}>
              {tab === 11 ? (
                <Historia items={items} select={select} />
              ) : tab === 10 ? (
                <Book
                  {...{
                    book,
                    chapter,
                    setChapter,
                    page,
                    go,
                    show,
                    tracks,
                    mark: tick,
                    done,
                    toggle,
                    items,
                    cats,
                    jumpTo,
                    allCards,
                  }}
                />
              ) : tab === 9 ? (
                <Randy
                  models={models}
                  selected={model}
                  choose={choose}
                  tracks={tracks}
                  mark={mark}
                  count={delivered}
                />
              ) : tab >= 6 ? (
                <Planner
                  {...{
                    tab,
                    personal,
                    change,
                    stops,
                    favs,
                    show: select,
                    start,
                    edit,
                    fit,
                    add,
                    remove,
                    status,
                    retry,
                  }}
                />
              ) : tab >= 3 ? (
                <Guide
                  tab={tab}
                  tracks={tracks}
                  update={(k, v) => record({ ...tracks, [k]: v })}
                  view={(k) => (k === "fauna" ? switchTab(3) : view([k]))}
                  animal={wild?.key}
                  show={showAnimal}
                />
              ) : listing ? (
                <>
                  {places.map((t) => (
                    <button
                      className="entry"
                      key={t.name}
                      onClick={() => jumpTo(t)}
                    >
                      <span>
                        {t.street
                          ? "Calle · ubicación aproximada"
                          : "Ir a la zona"}
                      </span>
                      {t.name}
                    </button>
                  ))}
                  {/randy/i.test(q) && (
                    <button className="randyLink" onClick={openBoard}>
                      <Car size={16} />
                      Lista completa de Randy<small>{delivered}/22</small>
                    </button>
                  )}
                  {!places.length && !filtered.length && (
                    <p>No hay resultados con estos filtros.</p>
                  )}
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
                  {tab === 2 && (
                    <div className="guide regionStats">
                      <Backups restore={restore} />
                      {[
                        ["Condados", Object.keys(areas)],
                        ["Ciudades y distritos", Object.keys(cities)],
                      ].map(([label, names]) => (
                        <details key={label}>
                          <summary>{label}</summary>
                          <p>
                            El mapa oficial nombra los condados sin dibujar
                            límites: la partición sigue la lista de regiones
                            del juego y cubre también las aguas, así que cada
                            punto tiene condado. Los dos desgloses se
                            superponen.
                          </p>
                          {names.map((name) => {
                            const r = regions[name];
                            if (!r) return null;
                            return (
                              <button
                                key={name}
                                onClick={() => {
                                  switchTab(1);
                                  Q(name);
                                  H(false);
                                }}
                              >
                                <span>{name}</span>
                                <small>
                                  {r.found}/{r.total} ·{" "}
                                  {Math.floor((r.found / r.total) * 100)} %
                                </small>
                              </button>
                            );
                          })}
                        </details>
                      ))}
                    </div>
                  )}
                  {visibleGroups.map(([name, Icon, ks]) => {
                    const on = ks.some((k) => active.includes(k)),
                      full = ks.every((k) => active.includes(k)),
                      show = expanded.includes(name);
                    return (
                      <div key={name} className="family">
                        <div className={"familyHead " + (on ? "on" : "")}>
                          <button
                            aria-expanded={show}
                            onClick={() =>
                              E(
                                show
                                  ? expanded.filter((v) => v !== name)
                                  : [...expanded, name],
                              )
                            }
                          >
                            <Icon size={19} />
                            {name}
                          </button>
                          {tab === 2 ? (
                            <small>
                              {total(ks, tally)} / {total(ks, counts)}
                            </small>
                          ) : (
                            <button
                              className="visibility"
                              aria-label={
                                (full ? "Ocultar " : "Mostrar ") + name
                              }
                              onClick={() => flip(ks)}
                            >
                              {on ? (
                                <Eye size={20} opacity={full ? 1 : 0.55} />
                              ) : (
                                <EyeOff size={20} />
                              )}
                            </button>
                          )}
                          <button
                            aria-label={"Desplegar " + name}
                            onClick={() =>
                              E(
                                show
                                  ? expanded.filter((v) => v !== name)
                                  : [...expanded, name],
                              )
                            }
                          >
                            <ChevronDown
                              size={16}
                              style={{
                                transform: show ? "rotate(180deg)" : "",
                              }}
                            />
                          </button>
                        </div>
                        {show && (
                          <div className="children">
                            {name === "Vehículos" &&
                              (!chapter || chapter >= 3) && (
                                <div>
                                  <button
                                    className="randyLink"
                                    onClick={openBoard}
                                  >
                                    <Car size={16} />
                                    Lista de Randy<small>{delivered}/22</small>
                                  </button>
                                </div>
                              )}
                            {ks.map((k) => (
                              <div key={k}>
                                <button
                                  onClick={() =>
                                    k === "card" ? cards() : view([k])
                                  }
                                >
                                  <img
                                    alt=""
                                    className="kindIcon"
                                    src={
                                      import.meta.env.BASE_URL +
                                      "icons/" +
                                      k +
                                      ".svg"
                                    }
                                    style={{ background: cats[k][1] }}
                                  />
                                  {k === "card"
                                    ? "Álbum de cartas"
                                    : cats[k][0]}
                                  <small>
                                    {tally[k]}/{counts[k]}
                                  </small>
                                </button>
                                <button
                                  aria-label={"Alternar " + cats[k][0]}
                                  onClick={() => flip([k])}
                                >
                                  {active.includes(k) ? (
                                    <Eye size={17} />
                                  ) : (
                                    <EyeOff size={17} />
                                  )}
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {only && !visibleGroups.length && (
                    <button className="album" onClick={() => Only(false)}>
                      Ver todas las categorías
                    </button>
                  )}
                  {tab === 2 && (
                    <button
                      className="album"
                      onClick={() => {
                        if (
                          confirm(
                            "¿Borrar los puntos marcados? Si tienes sincronización activa, también se borrarán de la copia vinculada.",
                          )
                        )
                          save(new Set());
                      }}
                    >
                      <RotateCcw size={16} />
                      Reiniciar puntos del mapa
                    </button>
                  )}
                </>
              )}
            </section>
            <footer>
              <strong>
                <Trophy size={18} color="#ff5897" />
                Puntos del mapa
                <small>
                  {done.size} / {items.length}
                </small>
              </strong>
              <div>
                <div
                  style={{ width: (100 * done.size) / items.length + "%" }}
                />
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
                  href="#"
                  // Se genera al pulsar: serializar todo el progreso en cada
                  // render bloqueaba el panel con miles de puntos marcados.
                  onClick={(e) => {
                    e.currentTarget.href =
                      "data:application/json;charset=utf-8," +
                      encodeURIComponent(
                        JSON.stringify({
                          points: [...done],
                          guide: tracks,
                          personal,
                        }),
                      );
                  }}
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
                    const backup = JSON.parse(await f.text());
                    const a = remap(
                      Array.isArray(backup) ? backup : backup.points,
                    );
                    if (!Array.isArray(a) || !a.every((i) => valid.has(i)))
                      throw Error();
                    if (backup.guide) {
                      const merged = { ...tracks };
                      for (const [key, value] of Object.entries(backup.guide)) {
                        if (typeof value === "boolean")
                          merged[key] = !!merged[key] || value;
                        else if (Number.isSafeInteger(value) && value >= 0)
                          merged[key] = Math.max(merged[key] || 0, value);
                      }
                      record(merged);
                    }
                    if (backup.personal) {
                      const b = remapPersonal(backup.personal);
                      const pins = b.pins.filter(
                        (i) =>
                          typeof i.id === "string" &&
                          i.id.startsWith("mine-") &&
                          i.personal === true &&
                          typeof i.title === "string" &&
                          Number.isFinite(i.x) &&
                          Number.isFinite(i.y),
                      );
                      const all = [
                        ...new Map(
                          [...pins, ...personal.pins].map((i) => [i.id, i]),
                        ).values(),
                      ];
                      change({
                        pins: all,
                        favs: [
                          ...new Set([
                            ...personal.favs,
                            ...b.favs.filter((k) => routeIds.has(k)),
                          ]),
                        ],
                        route: b.route.filter(
                          (k) => routeIds.has(k) || all.some((i) => i.id === k),
                        ),
                      });
                    }
                    save(new Set([...done, ...a]));
                  } catch {
                    alert("Selecciona una copia de progreso de ViceAtlas.");
                  }
                }}
              />
            </footer>
          </aside>
        </>
      )}
      <article>
        <div ref={box} className={"map " + mode + " size-" + markerSize} />
        <div className="distance" aria-hidden="true" />
        {!open && (
          <button
            className="float menu"
            aria-label="Abrir categorías"
            onClick={() => {
              switchTab(wild ? 3 : tab >= 6 ? tab : 0);
              O(true);
            }}
          >
            <Menu />
          </button>
        )}
        {tab === 9 && (
          <div className="mapKey">
            <button onClick={openBoard}>
              <Car size={16} />
              {model ? models[model - 1].title : "Lista de Randy"} · {delivered}
              /22
            </button>
          </div>
        )}
        {tab !== 9 && (wild || borders) && (
          <div className="mapKey">
            {wild && (
              <button onClick={() => W(null)}>
                <PawPrint size={16} />
                {wild.name}
                <X size={16} />
              </button>
            )}
            {borders && (
              <button onClick={() => setBorders(false)}>
                Condados · Límites estimados <X size={15} />
              </button>
            )}
          </div>
        )}
        <nav>
          <button
            aria-label="Límites estimados de los condados"
            title="Límites estimados de los condados"
            aria-pressed={borders}
            onClick={() => setBorders(!borders)}
          >
            <MapIcon />
          </button>
          <button
            title="Nombres de lugares"
            aria-label="Nombres de lugares"
            aria-pressed={names}
            onClick={() => N(!names)}
          >
            <MapPinned />
          </button>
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
          <button
            className="sizeToggle"
            aria-label="Tamaño de marcadores"
            title="Tamaño de marcadores"
            onClick={() => {
              const next =
                { small: "tiny", tiny: "off", off: "normal", normal: "small" }[
                  markerSize
                ] || "small";
              setMarkerSize(next);
              localStorage.setItem("atlas-size", next);
            }}
          >
            {markerSize === "off" ? <EyeOff /> : <MapPinned />}
            <small>
              {
                { small: "Mini", tiny: "XS", normal: "Med.", off: "Ver" }[
                  markerSize
                ]
              }
            </small>
          </button>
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
        {placing && (
          <button className="placement" onClick={() => place("")}>
            Toca el mapa para colocar «{placing}» · Cancelar
          </button>
        )}
        {pin && (
          <div className="float card">
            <button onClick={close}>
              <X />
            </button>
            <span>Marcador personal</span>
            <h3>{pin.title}</h3>
            <a
              href={
                "https://github.com/HackingByJT/viceatlas/issues/new?" +
                new URLSearchParams({
                  title: "Sugerencia de ubicación",
                  body:
                    "Coordenadas del mapa: X " +
                    pin.x +
                    " · Y " +
                    pin.y +
                    "\nDescribe la ubicación y adjunta una captura sin datos privados.",
                })
              }
              target="_blank"
              rel="noreferrer"
            >
              Proponer coordenadas en GitHub ↗
            </a>
            <div className="pointActions">
              <button
                onClick={() => {
                  const title = prompt("Nuevo nombre", pin.title)?.trim();
                  if (title) {
                    const p = { ...pin, title: title.slice(0, 70) };
                    change({
                      pins: personal.pins.map((i) => (i.id === pin.id ? p : i)),
                    });
                    editPin(p);
                  }
                }}
              >
                <Pencil />
                Editar
              </button>
              <button onClick={() => remove(pin)}>
                <Trash2 />
                Eliminar
              </button>
            </div>
            <button
              onClick={() =>
                personal.route.includes(pin.id)
                  ? (switchTab(7), O(true))
                  : add(pin)
              }
            >
              <Route />
              {personal.route.includes(pin.id) ? "Ver ruta" : "Añadir a ruta"}
            </button>
          </div>
        )}
        {sel && (
          <div className="float card" key={sel.id}>
            <button aria-label="Cerrar" onClick={close}>
              <X />
            </button>
            <span>
              {sel.source
                ? sel.zone
                : sel.model
                  ? "Randy · " + sel.label
                  : cats[sel.k][0] + " #" + number(sel)}
            </span>
            <h3>{sel.title}</h3>
            {sel.model && sel.model !== 23 && (
              <div className="cycle">
                <button
                  aria-label="Punto anterior"
                  onClick={() => nearby(sel, -1)}
                >
                  ‹
                </button>
                <button onClick={() => allSpots(sel.model)}>
                  Ver mapa · {sel.index + 1}/
                  {models[sel.model - 1].spots.length}
                </button>
                <button
                  aria-label="Punto siguiente"
                  onClick={() => nearby(sel, 1)}
                >
                  ›
                </button>
              </div>
            )}
            {!sel.model &&
              sel.k === "request" &&
              sel.title.includes("Randy") && (
                <button
                  className="randyLink"
                  onClick={() =>
                    choose(
                      models.find((m) => sel.title.startsWith(m.title))
                        ?.model || 23,
                    )
                  }
                >
                  Ver ubicaciones de Randy
                </button>
              )}
            <div className="pointActions">
              <button
                aria-pressed={personal.favs.includes(sel.id)}
                onClick={() => favorite(sel)}
              >
                <Heart
                  size={17}
                  fill={
                    personal.favs.includes(sel.id) ? "currentColor" : "none"
                  }
                />
                Favorito
              </button>
              <button
                onClick={() =>
                  personal.route.includes(sel.id)
                    ? (switchTab(7), O(true))
                    : add(sel)
                }
              >
                <Route size={17} />
                {personal.route.includes(sel.id) ? "Ver ruta" : "Añadir a ruta"}
              </button>
            </div>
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
              {sel.zone}
              {sel.city && sel.city !== sel.zone ? " · " + sel.city : ""}
              {sel.county && sel.county !== "Sin asignar"
                ? " · " + sel.county + " (aprox.)"
                : ""}{" "}
              · X {sel.x} · Y {sel.y}
            </strong>
            {sel.hint && <p>{sel.hint}</p>}
            <a
              href={
                sel.source
                  ? sel.source
                  : sel.model && !sel.original
                    ? wiki
                    : sel.id.startsWith("jr-")
                      ? "https://jeanropke.github.io/GTAVIMap/"
                      : base + "l/" + (sel.original || sel.id) + "/"
              }
              target="_blank"
              rel="noreferrer"
            >
              Ficha comunitaria ↗
            </a>{" "}
            <a href={issueLink(sel)} target="_blank" rel="noreferrer">
              Reportar error ↗
            </a>
            {sel.source ? (
              <button
                className={tracks[sel.id] ? "isDone" : ""}
                onClick={() => tick(sel.id)}
              >
                {tracks[sel.id]
                  ? "Desmarcar"
                  : sel.k === "card"
                    ? "Marcar como vendida"
                    : "Marcar como completada"}
              </button>
            ) : sel.k === "request" && sel.title.includes("Moses") ? (
              <button
                className={tracks["moses:" + sel.id] ? "isDone" : ""}
                onClick={() => tick("moses:" + sel.id)}
              >
                {tracks["moses:" + sel.id]
                  ? "Desmarcar entrega"
                  : "Marcar como entregado"}
              </button>
            ) : sel.model === 23 ? (
              <button onClick={openBoard}>Ver lista de Randy</button>
            ) : sel.model ? (
              <button
                className={tracks["randy:" + sel.model] ? "isDone" : ""}
                onClick={() => mark(sel.model)}
              >
                <Check size={16} />
                {tracks["randy:" + sel.model]
                  ? "Desmarcar entrega"
                  : "Marcar como entregado"}
              </button>
            ) : (
              <button
                className={done.has(sel.id) ? "isDone" : ""}
                onClick={() => toggle(sel.id)}
              >
                <Check />
                {done.has(sel.id) ? "Desmarcar" : "Marcar como encontrado"}
              </button>
            )}
          </div>
        )}
        <div className="source">
          <a
            href="https://jeanropke.github.io/GTAVIMap/"
            target="_blank"
            rel="noreferrer"
          >
            GTAVIMap
          </a>{" "}
          · Adaptación de{" "}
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
