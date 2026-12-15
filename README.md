# ViceAtlas

Mapa comunitario de Leonida en español. Usa Node.js 24 y ejecuta `npm ci`, `npm test` y `npm run dev`. Para generar y comprobar la distribución ejecuta `npm run build`. El proceso valida el catálogo y genera el cliente en `dist/client` y el servicio de progreso en `dist/server`.

La rama principal es `main`. GitHub Pages usa el flujo de GitHub Actions de main. La versión de Sites es independiente. En desarrollo se guarda el progreso en el navegador. La sincronización necesita un entorno que autentique e inyecte la identidad de usuario de forma fiable y un almacén R2 llamado BUCKET. No expongas el servicio directamente a Internet sin ese control.

## Guías y mantenimiento

- Usa `?lista=randy` o `?guia=moses`, `wyman`, `cartas`, `misiones` y `premios`. El filtro por capítulo conserva los puntos sin requisitos conocidos.
- El álbum registra ventas. El mapa general registra recogidas, incluidas las repetidas. Las entregas de Moses se registran por separado. Los proyectos de Wyman reutilizan el progreso de las piezas del mapa.
- En `extra.json` conserva el orden de las series y misiones porque los identificadores guardados dependen de él. Las misiones sin posición se muestran sin pin. Los objetivos del 100 % y los trofeos no implican un pago monetario.
- En `patches.json` cada actualización incluye versión, fecha y fuente. Las correcciones oficiales se listan en `fixed`. Para documentar un caso activo añade un registro con `active` verdadero, título en `title`, plataforma en `platform`, `version`, `date` y una prueba posterior al parche en `source`. Nunca heredes casos de otra versión. Las pruebas personales solo se guardan localmente.
- El catálogo base y los recursos del mapa están incluidos. El navegador consulta los catálogos comunitarios cada 24 horas mediante refresh.mjs. Las guías y notas se revisan manualmente. Los scripts históricos de importación requieren insumos externos y no son necesarios para compilar.

## Créditos

Datos y cartografía adaptados de [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) y aportaciones de [GTAVIMap](https://jeanropke.github.io/GTAVIMap/). Se reorganizaron categorías y se adaptaron los rótulos y coordenadas.

Guías adaptadas al español de los colaboradores de GTA Wiki bajo [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/), con las mismas condiciones para las adaptaciones correspondientes. Fuentes principales [Moses](https://gta.wiki/w/Moses_Watkins), [Wyman](https://gta.wiki/w/Wyman_Car_Collection), [cartas](https://gta.wiki/w/Collectible_Cards), [misiones](https://gta.wiki/w/Strangers_%26_Freaks_in_GTA_VI) y [progreso](https://gta.wiki/w/100%25_Completion_in_GTA_VI). Las notas de cambios enlazan a Rockstar Support. Proyecto no oficial.

## GitHub Pages y PWA

En Settings → Pages selecciona GitHub Actions. El flujo valida el proyecto y publica solo los archivos estáticos de `npm run pages` con la base /viceatlas/. La web es pública cuando se activa Pages, aunque el repositorio sea privado. Se requiere un plan compatible.

En el panel del mapa, pulsa el icono de instalación junto al nombre. En Safari para iPhone o iPad usa Compartir → Añadir a pantalla de inicio. En Android usa el menú de Chrome → Añadir a pantalla de inicio → Instalar.

Pages guarda el progreso en el dispositivo. Descarga ViceAtlas.json desde el pie del menú del sitio anterior y usa Importar progreso en la aplicación instalada. El mapa básico, las guías y los recursos locales ya visitados se conservan en caché. Las capturas externas y las teselas remotas requieren red. Después de actualizar, cierra las pestañas y vuelve a abrir la aplicación para activar la versión nueva.
