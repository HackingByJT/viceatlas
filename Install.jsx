import React, { useState, useRef } from "react";
import { Download, X } from "lucide-react";
let pending;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  pending = e;
});
window.addEventListener("appinstalled", () => {
  pending = null;
});
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  navigator.serviceWorker
    .register(import.meta.env.BASE_URL + "sw.js")
    .catch((e) => console.warn("Sin caché local", e));
}
export default function Install() {
  const dialog = useRef();
  const [installed, set] = useState(
    () =>
      window.matchMedia("(display-mode: standalone)").matches ||
      navigator.standalone,
  );
  if (installed) return null;
  async function install() {
    if (!pending) {
      dialog.current.showModal();
      return;
    }
    const prompt = pending;
    pending = null;
    try {
      await prompt.prompt();
      if ((await prompt.userChoice).outcome === "accepted") set(true);
    } catch {
      dialog.current.showModal();
    }
  }
  return (
    <>
      <button
        className="install"
        aria-label="Instalar ViceAtlas"
        title="Instalar ViceAtlas"
        onClick={install}
      >
        <Download size={19} />
      </button>
      <dialog className="installHelp" ref={dialog}>
        <button
          aria-label="Cerrar instrucciones"
          onClick={() => dialog.current.close()}
        >
          <X />
        </button>
        <img src={import.meta.env.BASE_URL + "apple.png"} width="60" alt="" />
        <h2>Instalar ViceAtlas</h2>
        <strong>iPhone o iPad</strong>
        <p>
          Abre esta página en Safari. Toca Compartir, elige Añadir a pantalla de
          inicio y pulsa Añadir. Activa Abrir como app web si aparece.
        </p>
        <strong>Android</strong>
        <p>
          Abre esta página en Chrome. En el menú ⋮ elige Añadir a pantalla de
          inicio y después Instalar.
        </p>
        <p>
          Para trasladar tu progreso, descarga ViceAtlas.json en el mapa
          anterior e impórtalo desde la aplicación instalada.
        </p>
      </dialog>
    </>
  );
}
