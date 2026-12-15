import React, { useState, useRef, useEffect } from "react";
import { X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { vault, keyName, newKey } from "./cloud.mjs";
const secret = localStorage.getItem(keyName);
const link = location.hash.match(/^#par=([a-f0-9]{48})$/)?.[1];
if (link) history.replaceState(null, "", location.pathname + location.search);
export default function Device({ dialog, status, retry }) {
  const registration = useRef();
  const [alerts, notify] = useState(
    localStorage.getItem("atlas-notify") === "yes",
  );
  async function toggleAlerts() {
    const enable =
      !alerts && (await Notification.requestPermission()) === "granted";
    if (!alerts && !enable)
      M("Activa los permisos de notificación en el navegador.");
    localStorage.setItem("atlas-notify", enable ? "yes" : "no");
    notify(enable);
  }
  const [msg, M] = useState(""),
    [reveal, R] = useState(false),
    [code, C] = useState(link || ""),
    [offline, F] = useState(""),
    [busy, B] = useState(false),
    [update, A] = useState(false),
    [waiting, W] = useState(false);
  async function join(create) {
    W(true);
    try {
      const key = create ? newKey() : code;
      const db = await vault(key);
      if (create ? !(await db.write(null, {})) : !(await db.read())) {
        M("Clave no encontrada. Revisa el código.");
        return;
      }
      localStorage.setItem(keyName, key);
      localStorage.removeItem("viceAtlas.snapshot.v1");
      sessionStorage.setItem("atlas-reopen", create ? "new" : "joined");
      location.reload();
    } catch {
      M("No se pudo conectar. Revisa la red y la clave.");
    } finally {
      W(false);
    }
  }
  useEffect(() => {
    const reopen = sessionStorage.getItem("atlas-reopen");
    if (link || reopen) dialog.current.showModal();
    if (reopen === "new") R(true);
    sessionStorage.removeItem("atlas-reopen");
    if (!navigator.serviceWorker) return;
    let interval;
    function listen(e) {
      if (e.data?.download) {
        F(e.data.download);
        B(!e.data.finished);
      }
    }
    navigator.serviceWorker.addEventListener("message", listen);
    navigator.serviceWorker.ready.then((r) => {
      registration.current = r;
      function check() {
        if (!r.waiting || !navigator.serviceWorker.controller) return;
        A(true);
        if (
          localStorage.getItem("atlas-notify") === "yes" &&
          window.Notification?.permission === "granted"
        )
          r.showNotification("ViceAtlas · Actualización disponible", {
            body: "Abre el mapa para actualizar.",
            icon: import.meta.env.BASE_URL + "icon-192.png",
            tag: "viceatlas-update",
          }).catch(() => {});
      }
      check();
      r.addEventListener("updatefound", () =>
        r.installing?.addEventListener("statechange", check),
      );
      interval = setInterval(() => r.update().catch(() => {}), 600000);
      r.active?.postMessage("status");
    });
    return () => {
      clearInterval(interval);
      navigator.serviceWorker.removeEventListener("message", listen);
    };
  }, []);
  function upgrade() {
    navigator.serviceWorker.addEventListener(
      "controllerchange",
      () => location.reload(),
      { once: true },
    );
    registration.current?.waiting?.postMessage("activate");
  }
  return (
    <>
      {update && (
        <button className="newVersion" onClick={upgrade}>
          Nueva versión · Actualizar
        </button>
      )}
      <dialog className="installHelp patch devices" ref={dialog}>
        <button
          aria-label="Cerrar ajustes"
          onClick={() => dialog.current.close()}
        >
          <X />
        </button>
        <h2>Mapa sin conexión</h2>
        <p>
          Guarda las dos vistas, calles, edificios, rutas, fauna e iconos. Las
          fotos externas requieren internet.
        </p>
        <button
          disabled={busy}
          onClick={() => {
            if (!registration.current?.active)
              return F("Abre la web con conexión y vuelve a intentarlo.");
            B(true);
            F("Preparando…");
            registration.current.active.postMessage("download");
          }}
        >
          {busy ? "Descargando…" : "Descargar mapa completo"}
        </button>
        <p role="status">{offline}</p>
        <h2>Sincronizar dispositivos</h2>
        <p>
          Supabase guarda una copia cifrada del progreso, los pines, favoritos y
          la ruta. Solo quien tenga tu clave puede leerla. Guárdala en un lugar
          seguro. No se puede recuperar.
        </p>
        {secret ? (
          <>
            <p role="status">{status}</p>
            <button onClick={retry}>Sincronizar ahora</button>
            <button onClick={() => R(!reveal)}>
              {reveal ? "Ocultar clave" : "Mostrar clave y QR"}
            </button>
            {reveal && (
              <>
                <p>
                  Escanea el QR en el otro dispositivo o pega la clave en la
                  aplicación instalada.
                </p>
                <QRCodeSVG
                  value={
                    location.origin +
                    import.meta.env.BASE_URL +
                    "#par=" +
                    secret
                  }
                  marginSize={3}
                />
                <input
                  aria-label="Clave privada"
                  readOnly
                  value={secret}
                  onFocus={(e) => e.target.select()}
                />
                <button
                  onClick={() =>
                    navigator.clipboard
                      .writeText(secret)
                      .then(() => M("Clave copiada."))
                      .catch(() =>
                        M("Selecciona la clave y cópiala manualmente."),
                      )
                  }
                >
                  Copiar clave
                </button>
              </>
            )}
            <button
              onClick={() => {
                if (
                  confirm(
                    "Se conservará el progreso local. Necesitarás la clave para volver a conectarte.",
                  )
                ) {
                  localStorage.removeItem(keyName);
                  localStorage.removeItem("viceAtlas.snapshot.v1");
                  location.reload();
                }
              }}
            >
              Desvincular
            </button>
          </>
        ) : (
          <>
            <button disabled={waiting} onClick={() => join(true)}>
              Crear copia cifrada
            </button>
            <p>
              ¿Ya tienes una copia? Combina el progreso de este dispositivo con
              ella.
            </p>
            <input
              type="password"
              placeholder="Clave de sincronización"
              value={code}
              onChange={(e) => C(e.target.value.trim().split("#par=").pop())}
            />
            <button
              disabled={waiting || !/^[a-f0-9]{48}$/.test(code)}
              onClick={() => join(false)}
            >
              Conectar y combinar
            </button>
          </>
        )}
        <p>{msg}</p>
        <h2>Actualizaciones</h2>
        <p>
          La aplicación busca versiones nuevas mientras está abierta. Tras
          actualizar, comprueba la descarga sin conexión.
        </p>
        {window.Notification && (
          <button onClick={toggleAlerts}>
            {alerts ? "Desactivar avisos" : "Activar avisos del sistema"}
          </button>
        )}
        <button
          onClick={() =>
            registration.current
              ?.update()
              .then(() => F("Comprobación finalizada."))
              .catch(() => F("Sin conexión."))
          }
        >
          Buscar actualizaciones
        </button>
      </dialog>
    </>
  );
}
