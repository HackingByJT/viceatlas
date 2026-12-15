# ViceAtlas

Mapa comunitario de Leonida en español. Usa Node.js 24 y ejecuta `npm ci`, `npm test` y `npm run dev`. Para generar y comprobar la distribución ejecuta `npm run build`. El proceso valida el catálogo y genera el cliente en `dist/client` y el servicio de progreso en `dist/server`.

La rama principal es `main`. El despliegue privado de Sites se publica por separado. En desarrollo se guarda el progreso en el navegador. La sincronización necesita un entorno que autentique e inyecte la identidad de usuario de forma fiable y un almacén R2 llamado BUCKET. No expongas el servicio directamente a Internet sin ese control.

## Guías y mantenimiento

- Usa `?lista=randy` o `?guia=moses`, `wyman`, `cartas`, `misiones` y `premios`. El filtro por capítulo conserva los puntos sin requisitos conocidos.
- El álbum registra ventas. El mapa general registra recogidas, incluidas las repetidas. Las entregas de Moses se registran por separado. Los proyectos de Wyman reutilizan el progreso de las piezas del mapa.
- En `extra.json` conserva el orden de las series y misiones porque los identificadores guardados dependen de él. Las misiones sin posición se muestran sin pin. Los objetivos del 100 % y los trofeos no implican un pago monetario.
- En `patches.json` cada actualización incluye versión, fecha y fuente. Las correcciones oficiales se listan en `fixed`. Para documentar un caso activo añade un registro con `active` verdadero, título en `title`, plataforma en `platform`, `version`, `date` y una prueba posterior al parche en `source`. Nunca heredes casos de otra versión. Las pruebas personales solo se guardan localmente.
- El catálogo base y los recursos del mapa están incluidos. El navegador consulta los catálogos comunitarios cada 24 horas mediante refresh.mjs. Las guías y notas se revisan manualmente. Los scripts históricos de importación requieren insumos externos y no son necesarios para compilar.

## Créditos

Datos y cartografía adaptados de [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) y aportaciones de [GTAVIMap](https://jeanropke.github.io/GTAVIMap/). Se reorganizaron categorías y se adaptaron los rótulos y coordenadas.

Guías adaptadas al español de los colaboradores de GTA Wiki bajo [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/), con las mismas condiciones para las adaptaciones correspondientes. Fuentes principales [Moses](https://gta.wiki/w/Moses_Watkins), [Wyman](https://gta.wiki/w/Wyman_Car_Collection), [cartas](https://gta.wiki/w/Collectible_Cards), [misiones](https://gta.wiki/w/Strangers_%26_Freaks_in_GTA_VI) y [progreso](https://gta.wiki/w/100%25_Completion_in_GTA_VI). Las notas de cambios enlazan a Rockstar Support. Proyecto no oficial.
