[![ViceAtlas · Mapa interactivo](media/viceatlas.png)](https://hackingbyjt.github.io/viceatlas/)

# <img src="public/icon-192.png" width="38" alt=""> ViceAtlas

[Abrir el mapa](https://hackingbyjt.github.io/viceatlas/) · [Último despliegue](https://github.com/HackingByJT/viceatlas/actions/workflows/pages.yml)

Mapa comunitario de Leonida en español. Usa Node.js 24 y ejecuta `npm ci`, `npm test` y `npm run dev`. Para generar y comprobar la distribución ejecuta `npm run build`. El proceso valida el catálogo y genera el cliente en `dist/client` y el servicio de progreso en `dist/server`.

La rama principal es `main`. GitHub Pages usa el flujo de GitHub Actions de main. La versión de Sites es independiente. En desarrollo se guarda el progreso en el navegador. La implementación anterior de Sites necesita un entorno que autentique e inyecte la identidad de usuario de forma fiable y un almacén R2 llamado BUCKET. No expongas el servicio directamente a Internet sin ese control.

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

## Sincronización en GitHub Pages

En la cabecera del panel, pulsa la nube y selecciona **Crear copia cifrada**. Guarda la clave privada. En la segunda instalación pega la clave o escanea el QR y selecciona **Conectar y combinar**. El navegador combina los registros y sincroniza cambios al recuperar la conexión, al volver a la pestaña y cada 20 segundos mientras está activa. Desvincular mantiene los datos locales. La clave queda en el dispositivo y no se incluye en la exportación. Evita compartir capturas del QR o su enlace.

La copia se cifra con AES-GCM antes de enviarse a Supabase. El cliente usa una clave publicable. La política de acceso a las filas y la tabla se definen en supabase/migrations. Cada escritura comprueba la revisión anterior. Los cambios simultáneos sobre el mismo campo pueden reemplazarse. Los informes personales de fallos y las preferencias de visualización permanecen en el dispositivo.

## Descargas y avisos

El botón de nube permite descargar todos los recursos locales, incluidas ambas vistas, los edificios, las rutas y la fauna. Tras actualizar, vuelve a descargar los recursos que falten. El navegador puede liberar espacio. Las fotos y teselas externas necesitan conexión. Los avisos de actualización funcionan con la web abierta. En iOS la disponibilidad de las notificaciones depende del modo instalado y los permisos del sistema.

Las calles se aproximan a partir de descripciones comunitarias. Los pines de misión pueden indicar el lugar del encargo, un objetivo o una referencia próxima. Las ubicaciones relacionadas se presentan aparte del inicio de la misión.

## Verificación y rendimiento

Ejecuta `npm run verify:locations` con acceso a Internet para comparar las coordenadas del catálogo con Open GTA 6 Map y GTAVIMap. El comando informa de diferencias sin sobrescribir archivos. La coincidencia con una fuente comunitaria no acredita por sí sola la posición dentro del juego.

La pestaña Progreso permite consultar los cinco condados y diez áreas urbanas, filtrar sus puntos y restaurar hasta cuatro copias locales anteriores. Los polígonos urbanos se adaptaron de [districts.json](https://gta6.fbritoferreira.com/data/districts.json). El mapa oficial de Rockstar imprime los nombres de los condados sin dibujar límites entre ellos, así que la partición de `areas.json` se ancla a la lista de regiones del juego publicada por PowerPyx y a las subregiones impresas en el mapa: cada lugar con nombre cae en su condado, los cinco polígonos comparten borde sin huecos ni solapes y cubren también las aguas, de modo que todo punto del catálogo tiene condado y el progreso por condado suma el total. Se regenera y valida con `python3 counties.py`.

El mapa usa una imagen única en alta resolución como fondo a cualquier zoom (11.784 × 13.800 px, día y noche en `public/map-day.webp` y `public/map-night.webp`), para que la costa conserve su forma original y se vea nítida también en el detalle, con cartografía vectorial transparente encima con calles, edificios y nombres de calles. La imagen se genera uniendo las teselas de zoom 4 del proyecto Open GTA 6 Map (CC BY 4.0) con realce de nitidez mediante `python3 generate_map_image.py` (requiere Pillow). Las teselas base de zoom 0 y 1 se derivan de las de zoom 2 con `python3 regenerate_tiles.py` (requiere Pillow), para que los canales entre islas no se cierren al reducirlas. El dibujo detallado y las rutas se calculan en trabajadores web. Los marcadores visibles se agrupan por celdas y se dibujan con Canvas. Al alcanzar el zoom máximo, toca un grupo para elegir la ubicación. Las fichas permiten abrir borradores de incidencias en GitHub. Solo se publican si el usuario decide enviarlos.
