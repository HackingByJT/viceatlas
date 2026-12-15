import React, { useState } from "react";
import reports from "./patches.json";
export default function Patches() {
  const [build, B] = useState(""),
    [platform, P] = useState("PS5"),
    [tests, T] = useState(() => {
      try {
        return JSON.parse(localStorage.getItem("atlas.tests")) || [];
      } catch {
        return [];
      }
    });
  const match = (r) =>
    (!r.platform || r.platform.includes(platform)) &&
    (!build.trim() || r.version === build.trim());
  const verified = reports.filter(
    (r) =>
      match(r) &&
      r.active &&
      r.date &&
      r.version &&
      r.source?.startsWith("https://"),
  );
  function save(a) {
    localStorage.setItem("atlas.tests", JSON.stringify(a));
    T(a);
  }
  return (
    <div className="guide patch">
      <h2>Glitches por actualización</h2>
      <label>
        Plataforma
        <select value={platform} onChange={(e) => P(e.target.value)}>
          <option>PS5</option>
          <option>Xbox Series X</option>
          <option>Xbox Series S</option>
        </select>
      </label>
      <div className="booknav">
        <button onClick={() => B("")}>Todas</button>
        {reports
          .filter((r) => r.fixed)
          .map((r) => (
            <button
              key={r.version}
              aria-pressed={r.version === build}
              onClick={() => B(r.version)}
            >
              {r.version}
            </button>
          ))}
      </div>
      <label>
        Versión del juego
        <input
          maxLength={30}
          list="versions"
          placeholder="Todas las versiones"
          value={build}
          onChange={(e) => B(e.target.value)}
        />
      </label>
      <datalist id="versions">
        {[...new Set([...reports, ...tests].map((r) => r.version))].map((v) => (
          <option key={v}>{v}</option>
        ))}
      </datalist>
      <h3>Activos verificados · {verified.length}</h3>
      {!verified.length && (
        <p>
          Sin pruebas públicas confirmadas para esta selección. Un fallo de un
          parche anterior no se considera activo en el siguiente.
        </p>
      )}
      {verified.map((r) => (
        <p key={r.source}>
          <a href={r.source} target="_blank" rel="noreferrer">
            {r.title} ↗
          </a>{" "}
          · {r.version} · {r.date}
        </p>
      ))}
      {reports
        .filter((r) => r.fixed && match(r))
        .map((r) => (
          <details key={r.version}>
            <summary>
              Corregidos · {r.version} ({r.fixed.length})
            </summary>
            <p>
              Selección del {r.date} para {platform}
            </p>
            {r.fixed.map((t) => (
              <div className="goal" key={t}>
                {t}
              </div>
            ))}
            <p>
              <a href={r.source} target="_blank" rel="noreferrer">
                Notas de Rockstar ↗
              </a>
            </p>
          </details>
        ))}
      <a
        href="https://support.rockstargames.com/"
        target="_blank"
        rel="noreferrer"
      >
        Soporte de Rockstar ↗
      </a>
      <h3>Mis pruebas</h3>
      <p>
        Indica arriba la versión exacta. Las pruebas personales se guardan solo
        en este dispositivo y quedan fuera de los verificados.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = e.currentTarget;
          const title = f.elements.caseName.value.trim();
          if (!build.trim() || !title) return;
          save([
            {
              id: crypto.randomUUID(),
              title,
              version: build.trim(),
              platform,
              date: new Date().toLocaleDateString("es"),
              result: f.elements.result.value,
            },
            ...tests,
          ]);
          f.reset();
        }}
      >
        <input
          name="caseName"
          aria-label="Nombre del fallo"
          required
          maxLength={100}
          placeholder="Nombre del fallo"
        />
        <select name="result" aria-label="Resultado">
          <option>Se reproduce</option>
          <option>No se reproduce</option>
        </select>
        <button disabled={!build.trim()}>Guardar prueba</button>
      </form>
      {tests.filter(match).map((r) => (
        <div key={r.id} className="goal">
          <div>
            {r.title}
            <small>
              {r.version} · {r.result} · {r.date}
            </small>
          </div>
          <button onClick={() => save(tests.filter((x) => x.id !== r.id))}>
            Eliminar
          </button>
        </div>
      ))}
    </div>
  );
}
