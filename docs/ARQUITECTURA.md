# Arquitectura de Madrid Neón

## Punto de partida (rama `copia-estable-1`, commit bda42b9)

25 archivos sueltos y unas 5.000 líneas muy densas que comparten 756 variables globales.

| Síntoma | Medida | Consecuencia |
|---|---|---|
| Archivos que usan otros cargados después | 59 relaciones | El motor gráfico conoce el juego; nada se puede probar o cambiar por separado |
| Parejas que se necesitan mutuamente | 42 | Tocar una parte rompe otra |
| Variables modificadas desde otro archivo | 16 (`wanted`, `mission`, `paused`, `camYaw`…) | No se sabe quién cambió el estado |
| Archivo mayor | `game.js`, 963 líneas | Mezcla física, IA, policía, cámara, guardado y combate |
| Contenido dentro de la lógica | misiones, vehículos, armas, locales | Añadir una pieza obliga a tocar varios sitios |

Lo que funciona y se conserva: mundo procedural sin descargas, cuatro calidades, publicación sin compilar.

## Objetivo

Cada capa solo puede usar las que tiene encima en esta lista:

0. `src/nucleo` estado de la partida y utilidades. No usa nada más.
1. `src/motor` gráficos, luces, sonido, entrada, guardado. No sabe qué es una misión.
2. `src/mundo` calles, edificios, monumentos, interiores, metro.
3. `src/vehiculos`, `src/personajes` física, modelos y comportamiento.
4. `src/juego` policía, combate, dinero, atracos.
5. `src/historia` misiones, escenas.
6. `src/online`, `src/interfaz`.

El contenido (vehículos, armas, misiones, locales, vecinos, monumentos) va en fichas en `src/contenido/`, separado de la lógica.
Cuando una capa baja tiene que avisar a una alta, emite un evento; no la llama.

## Pasos

Cada paso es pequeño, pasa todas las pruebas y se guarda por separado. Si algo falla, se deshace solo ese paso.

- [x] 0. Copia `estable-1`, rama, pruebas en el repositorio, huella exacta, beta
- [x] 1. Carpetas por capas, estilos y librerías aparte
- [x] 2. Dividir `game.js` en 19 piezas (estado, guardado, colisiones, tráfico, conducción, peatones, policía, combate, cámara, bucle…)
- [x] 3. Estado con dueño y bus de eventos: `escritasDesdeOtraCapa` a 0
- [x] 4. Romper las dependencias hacia arriba: `llamadasHaciaArriba` y `capasInvertidas` a 0 (eran 269 y 21)
- [x] 5. Fichas en `src/contenido/`, una misión y un vecino por archivo, y guía [cómo añadir una pieza](ANADIR.md)
- [x] 6. Módulos de JavaScript: cada archivo declara qué usa de los demás y qué ofrece

## Módulos

- `src/main.js` es la lista de archivos y termina con `avisa('arrancar')`. Al cargarse, un archivo solo define cosas y se apunta a eventos; lo que necesite a los demás ya cargados va en «arrancar» o «montar».
- `npm run importes` escribe los `import`/`export` y el mapa de versiones de `index.html`. La versión sale del contenido: el móvil solo vuelve a bajar lo que ha cambiado y no mezcla versiones. Publicar la beta falla si no está al día.
- Quedan ciclos dentro de una misma capa (el mayor, 9 archivos de `juego`). No molestan mientras nada se use al cargar.
- El juego ya no se abre con doble clic: los módulos necesitan un servidor (`python3 -m http.server`).
- Las pruebas ven los nombres internos porque su servidor los asoma a `window`; el juego publicado, no. El caso `publicado` prueba la versión sin asomar.

## Reglas del código

- **Una variable solo la cambia su archivo.** Las de `src/nucleo/estado.js` se leen por su nombre y se cambian con `cambia.paused(true)`, `cambia.wanted(2)`… Las demás tienen su función `ponX`.
- **Hacia abajo se llama; hacia arriba se avisa.** Si algo de una capa baja interesa a una alta: `avisa('evento', datos)` abajo y `escucha('evento', f)` arriba (`src/nucleo/eventos.js`).

La lista de eventos, con lo que hace cada uno, está en `src/nucleo/eventos.js`. Se usan como funciones normales: `crime(10)` avisa de un delito y responde la policía. No devuelven nada.

Para preguntar en vez de avisar: `aporta('remotos', f)` arriba y abajo `reune('remotos')` (todas las respuestas) o `primera('acción en la calle')` (la primera que no esté vacía). Así se añade un botón de acción nuevo sin tocar `acciones.js`.

Las salas especiales, como el metro, se describen con funciones propias: `piso` (altura), `paso`, `pisable`, `viajero` y `contexto`.

## Red de seguridad

- `npm run probar`: 35 pruebas en unos cuatro minutos (antes, `npm install && npx playwright install chromium`). Cuántas van a la vez sale de los núcleos y la memoria; `A_LA_VEZ=2 npm run probar` lo fuerza. `npm run probar -- gente` ejecuta todas las partes de `gente`.
- `npm run huella`: con el mismo azar, mundo, simulación e imágenes deben coincidir con el commit `bd3fc36` **fuera del Retiro**, que se está rehaciendo a propósito. `ZONA=` (vacío) compara también el parque; `REF=` elige otro commit o rama.
- `npm run dependencias`: las cifras de `limites.json` solo pueden bajar. Se miden por capas, no por archivos, para que dividir un archivo no cuente como empeorar. En `estable-1` había 269 llamadas de una capa a otra superior. Detalle con `-- --detalle`; tras mejorar, `-- --fijar`.
- `herramientas/publicar-beta.sh "qué cambia"`: publica en `/beta/`, con partida y salas propias.
