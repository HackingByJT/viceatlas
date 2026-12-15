import React, { useState } from "react";
import { Car, Check, MapPin, Warehouse, ChevronRight } from "lucide-react";
import { wiki } from "./randy.mjs";
export default function Randy({
  models,
  selected,
  choose,
  tracks,
  mark,
  count,
}) {
  const [text, search] = useState(""),
    [pending, filter] = useState(false);
  const norm = (s) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const rows = models
    .slice(0, 22)
    .filter(
      (m) =>
        (!pending || !tracks["randy:" + m.model]) &&
        norm(m.title + " " + m.model).includes(norm(text.trim())),
    );
  return (
    <div className="guide randy">
      <h2>
        Lista de Randy <span>{count} / 22</span>
      </h2>
      <p>
        Elige un modelo para ver solo sus ubicaciones. Una plaza puede estar
        vacía u ocupada por otro coche. Marca la entrega cuando Randy la acepte.
      </p>
      <button className="delivery" onClick={() => choose(23)}>
        <Warehouse size={19} />
        Entrega · Leonida Auto World
        <ChevronRight size={16} />
      </button>
      <div className="finder">
        <input
          type="search"
          value={text}
          onChange={(e) => search(e.target.value)}
          placeholder="Buscar vehículo…"
        />
        <button aria-pressed={pending} onClick={() => filter(!pending)}>
          Pendientes
        </button>
      </div>
      {rows.map(({ title, model, spots }) => (
        <div className="goal" key={model}>
          <button
            className="tick"
            aria-label={"Entregado: " + title}
            aria-pressed={!!tracks["randy:" + model]}
            onClick={() => mark(model)}
          >
            {tracks["randy:" + model] && <Check size={15} />}
          </button>
          <button
            className="rModel"
            aria-pressed={model === selected}
            onClick={() => choose(model)}
          >
            <div>
              <strong>
                {model}. {title}
              </strong>
              <small>
                {spots.length} puntos ·{" "}
                {spots.some((p) => p.kind === "mission")
                  ? "Incluye misión"
                  : spots.some((p) => p.kind === "tip")
                    ? "Incluye pista"
                    : "Apariciones posibles"}
              </small>
            </div>
            <MapPin size={16} />
          </button>
        </div>
      ))}
      {!rows.length && <p>No quedan modelos con estos filtros.</p>}
      <p>
        Datos de Open GTA 6 Map y adaptación de{" "}
        <a href={wiki} target="_blank" rel="noreferrer">
          GTA Wiki · Randy’s Wish List
        </a>{" "}
        ·{" "}
        <a href="https://creativecommons.org/licenses/by-nc-sa/3.0/">
          CC BY-NC-SA 3.0
        </a>
      </p>
    </div>
  );
}
