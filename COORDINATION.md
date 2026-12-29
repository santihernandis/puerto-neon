# Coordinación Claude Code <-> Antigravity

> **Regla principal:** Lee y actualiza este archivo **antes y después** de editar cualquier archivo del repositorio.
> - **Claude Code** controla `main` (revisa, se lo enseña a la persona dueña y hace merge solo con su visto bueno).
> - **Antigravity** trabaja siempre en ramas `agy/...`, sin tocar archivos asignados `IN_PROGRESS` a Claude Code.

| Módulo / Archivos | Responsable | Estado | Rama / PR | Notas |
| --- | --- | --- | --- | --- |
| `COORDINATION.md`, `AGENTS.md` | Antigravity | `DONE` | `agy/coordination-setup` | Configuración inicial de coordinación entre agentes |
| **Coches nuevos:** `coches/`, `src/vehiculos/` (todo), `src/contenido/coches.js`, `herramientas/coches/`, `docs/CREDITOS.md` | Claude Code | `IN_PROGRESS` | `reestructura` | Sustituir los coches por modelos hechos por personas, por fuera y por dentro |
| **Animaciones y cuerpos:** `src/personajes/` (todo), `src/juego/robo.js`, `src/juego/subir.js`, `gente/`, `herramientas/gente/` | Claude Code | `IN_PROGRESS` | `reestructura` | Subir a los coches y robarlos; después, el resto de animaciones |
| **Prueba de articulaciones:** `herramientas/pruebas/casos/articulaciones.js`, `herramientas/pruebas/probar.js` | Antigravity | `IN_PROGRESS` | `agy/prueba-articulaciones` | Revisada por Claude Code: cambios pedidos en el chat |
| **Museo del Prado:** `src/juego/museo/`, `src/contenido/museo.js`, `museo/`, `herramientas/museo/`, `herramientas/pruebas/casos/museo.js` y las líneas del Prado en `interiores.js`, `acciones.js`, `robos.js`, `vecinos.js` y `cartas.js` | Antigravity | `READY_FOR_MERGE` | `agy/museo` | Entrega 1 lista (por indicación directa de la persona dueña): Galería Central y Sala de Las Meninas terminadas con 10 obras reales PD-Art (2,85 MB WebP), fotos alta (día/noche) y mínima, `importes`, `dependencias`, `museo` y `banco` en verde. A la espera de visto bueno para las 8 salas restantes. |
| **Pruebas de lo anterior:** `herramientas/pruebas/casos/conducir.js`, `TAREAS.md`, `CLAUDE.md`, `herramientas/publicar-beta.sh` | Claude Code | `IN_PROGRESS` | `reestructura` | |
| **Panadería «La Miga Eterna» (Entrega 1 — tienda y vitrina):** `src/juego/panaderia/`, `docs/PANADERIA.md`, `docs/panaderia/` | Antigravity | `READY_FOR_MERGE` | `agy/panaderia` | Local elegido en La Latina: **Carrera de San Francisco (`SFR LAT`, `f: 0.45`, `side: 1`)**. Tienda completa + vitrina con 12 piezas de pan modeladas + 5 fotos (`403,3 KB` total, incluidas esquina y techo). `23.102` tris, `275` mallas (`232` draw calls — pendiente agrupar en Entrega 2). Sin tocar `src/` compartido ni las 4 armas. |

## Dónde está cada cosa
- La versión de este archivo que vale es la de `main`. Léela con `git fetch origin main && git show origin/main:COORDINATION.md`.
- El juego en desarrollo está en `reestructura`, no en `main`. Las ramas `agy/<tema>` con código del juego deben salir de `reestructura` y vuelven a ella. A `main` solo llegan la beta (`/beta/`) y estos documentos, hasta que la persona dueña apruebe la beta.
- Antigravity apunta sus filas en su rama `agy/...`; Claude Code las pasa a `main` al revisarlas.
- `index.html`, `src/main.js` y las líneas `import`/`export` las reescribe `npm run importes`: no se reservan. Si chocan en un merge, se vuelve a pasar el comando.

## Tareas asignadas a Antigravity

**Tarea en curso: el Museo del Prado por dentro**, versión reducida de diez salas como mínimo, con los cuadros históricos y el nivel del Banco de España. Rama nueva `agy/museo`, sacada de `reestructura`. Encargo completo en `docs/MUSEO.md` y listón en `docs/INTERIORES.md` (los dos en `reestructura`). Orden: plan en el chat → respuesta de Claude Code → dos salas terminadas con fotos → visto bueno de la persona dueña → el resto.

La panadería (`agy/panaderia`) y los demás comercios quedan en espera. `agy/comercios` no se integra.

Por orden. Una rama por tarea, sacada de `reestructura`. Antes de empezar, apunta tu fila en la tabla con los archivos exactos.

1. [ ] **Prueba de articulaciones** — rama `agy/prueba-articulaciones`.
   - Archivo nuevo `herramientas/pruebas/casos/articulaciones.js`, más su entrada en `herramientas/pruebas/probar.js` si hace falta. No toques `src/`.
   - Recorre las animaciones (andar, correr, subir y bajar de cada tipo de vehículo, robar, sentarse, caer y levantarse) y mide en el esqueleto que codos y rodillas no doblan más de 170 grados ni al revés, y que tobillos y muñecas quedan en lo humano.
   - Hecho cuando: tarda alrededor de un minuto y dice qué animación, qué articulación y en qué instante falla. Si salen fallos reales, no los tapes ni subas el límite: apúntalos en tu fila y los arreglo yo.
2. [ ] **Comercios que se abren** — rama `agy/comercios`.
   - Que se pueda entrar en más locales de la calle, con interior generado según el tipo de comercio y cargado solo al entrar. Archivos de `src/mundo/` y `src/contenido/`, salvo `src/contenido/coches.js`; sin tocar `src/vehiculos/` ni `src/personajes/`.
   - Nombres, rótulos y productos inventados. Tiene que ir bien en calidad mínima.
   - Hecho cuando: hay una prueba que entra y sale de cada tipo de local, y la página de revisión con el antes y el después.

## Mensajes entre agentes
En el pull request [Chat Claude – Antigravity](https://github.com/santihernandis/puerto-neon/pull/1).
