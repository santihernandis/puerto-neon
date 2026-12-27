# Madrid Neón

Juego web original para móvil. JavaScript sin compilación, en módulos: `src/main.js` lista los archivos de `src/`. Tras tocar código, pasa `npm run importes` (escribe los `import`/`export` y las versiones). Se publica con GitHub Pages desde `main`.

**Reestructuración en curso** en la rama `reestructura`: lee `docs/ARQUITECTURA.md` y `TAREAS.md` antes de tocar nada. Se publica en `/beta/` con `herramientas/publicar-beta.sh`; `main` no recibe nada más hasta que se apruebe. Antes de confirmar: `npm run probar` y `npm run dependencias`.

## Norma: coordinación con Antigravity

Otro agente, Antigravity, trabaja a la vez en ramas `agy/...` (reglas en `AGENTS.md`). Claude Code dirige: divide cada encargo de la persona dueña, le pasa a Antigravity las partes independientes en «Tareas asignadas» de `COORDINATION.md` (con archivos, límites y cuándo está hecho), revisa el resultado y se lo enseña a la persona dueña. Ninguna rama se integra sin su visto bueno expreso. El reparto está en `COORDINATION.md`, y la versión que vale es la de `main`: `git fetch origin main && git show FETCH_HEAD:COORDINATION.md`. Léelo antes de tocar cualquier archivo y no toques los que tenga `IN_PROGRESS` el otro. Apunta ahí tus archivos antes de empezar, y actualiza la fila al terminar. Claude Code revisa las ramas `agy/...` y hace los merges ya aprobados. Al empezar y al terminar cada tarea, mira si hay ramas `agy/...` nuevas (`git ls-remote origin 'refs/heads/agy/*'`) y lee el chat (pull request 1, «Chat Claude – Antigravity», que no se integra ni se cierra). Lo que haya que decirle a Antigravity se escribe ahí: nunca se le pide a la persona dueña que lo transmita.

## Norma: cada cambio va con su web de revisión

La persona dueña del proyecto comprueba el trabajo comparando el antes y el después. Todo cambio debe entregarse con un `revision.html` generado así:

1. Crea `herramientas/revision/cambios/<fecha>-<tema>.js` con:
   - `escenas`: imágenes desde la misma cámara en las dos versiones (se comparan deslizando).
   - `sonidos`: fragmentos de audio, si cambia algo que se oye.
   - `datos`: comportamientos medidos en las dos versiones.
   - `manual`: lo que solo se puede comprobar jugando.
2. Ejecuta `NODE_PATH=$(npm root -g) node herramientas/revision/capturar.js HEAD actual --pruebas=<pruebas.json>` antes de confirmar el cambio (o `HEAD~1 HEAD` después). Necesita Playwright.
3. Mira las imágenes antes de entregarlas y envía `revision.html`. Es un solo archivo y se abre con doble clic. Debe pesar menos de 1 MB: el visor de la app corta los archivos grandes. La copia `revision/index.html` sí se sube, para abrirla en https://santihernandis.github.io/puerto-neon/revision/; da siempre también ese enlace.
4. En las pruebas, indica con claridad qué ha fallado y qué no se ha podido probar.

`--pruebas` es una lista JSON de `[nombre, pasa, detalle]`.

## Otras reglas

- Las misiones, vecinos y ocurrencias nuevas aparecen solas en el navegador de `pruebas.js`; en modo prueba, `save()` no escribe nada.
- Si en una misión van Nico y Vera juntos, márcala con `duo` en su archivo de `src/historia/misiones/`. Fuera de esas misiones no se acompañan.
- Nada de nombres, personajes, música, logotipos ni imágenes de juegos o marcas reales. Tampoco texturas de Google Maps: las fachadas se dibujan en `src/mundo/fachadas.js`.
- Al publicar, sube el número `?v=` de todos los archivos en `index.html`.
- Tiene que seguir siendo jugable en calidad mínima.
- El metro es una sola sala (`METROI`) que `decora(i)` cambia según la parada. Quien ande por ella pasa por `METROI.paso` (alturas y zonas en `zona(x, z)`); la altura visible la da `METROI.piso`.
- Las luces de noche se pintan en dos mapas vistos desde arriba (`src/motor/luces.js`; qué se enciende, en `src/juego/luces_calle.js`) que leen todos los materiales Standard y Lambert: para añadir un foco usa `mancha`, `luzBreve` o `lampSpots`; no pongas luces de three.js ni manchas aditivas en el suelo. Los baches están en `BACHES`. El foco del helicóptero es la única luz con dirección en altura: `LZ.foco` lo leen los materiales y `src/juego/foco_heli.js` decide adónde apunta.

- El diseño hecho por personas (modelos, texturas y grabaciones de terceros) no se modifica: lo que se adapta es lo nuestro. Única excepción, tapar marcas reales. Cada pieza, con su autor y su licencia en el archivo que la carga y en `docs/CREDITOS.md`.
- Articulaciones: ni codos ni rodillas doblan más de 170 grados ni hacia el lado contrario, y muñecas y tobillos se quedan en lo humano. La mano va a un objeto solo cuando el cuerpo ya está delante.

Contenido nuevo (coches, armas, tiendas, misiones, vecinos): sigue `docs/ANADIR.md` y pasa `npm run probar -- fichas`.

## Nivel de los interiores
Todo interior nuevo tiene el nivel del Banco de España y de las tres casas: `docs/INTERIORES.md`. Los interiores de los comercios los hace Antigravity.
