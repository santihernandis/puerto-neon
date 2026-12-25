# Arquitectura de Madrid Neón

## Punto de partida (etiqueta `estable-1`)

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
- [ ] 6. Pasar a módulos de JavaScript (`import`/`export`), posible solo cuando no quedan ciclos

El orden importa: con ciclos, los módulos se cargarían en otro orden y el juego no arrancaría.

## Reglas del código

- **Una variable solo la cambia su archivo.** Las de `src/nucleo/estado.js` se leen por su nombre y se cambian con `cambia.paused(true)`, `cambia.wanted(2)`… Las demás tienen su función `ponX`.
- **Hacia abajo se llama; hacia arriba se avisa.** Si algo de una capa baja interesa a una alta: `avisa('evento', datos)` abajo y `escucha('evento', f)` arriba (`src/nucleo/eventos.js`).

La lista de eventos, con lo que hace cada uno, está en `src/nucleo/eventos.js`. Se usan como funciones normales: `crime(10)` avisa de un delito y responde la policía. No devuelven nada.

Para preguntar en vez de avisar: `aporta('remotos', f)` arriba y abajo `reune('remotos')` (todas las respuestas) o `primera('acción en la calle')` (la primera que no esté vacía). Así se añade un botón de acción nuevo sin tocar `acciones.js`.

Las salas especiales, como el metro, se describen con funciones propias: `piso` (altura), `paso`, `pisable`, `viajero` y `contexto`.

## Red de seguridad

- `npm run probar`: 16 pruebas en unos dos minutos (necesita Playwright; `NODE_PATH=$(npm root -g)` si es global).
- `npm run huella`: con el mismo azar, mundo, simulación e imágenes deben ser idénticos a `estable-1`. Durante la reestructuración no se aceptan diferencias. Tras un cambio visual aprobado, se crea otra etiqueta y se usa con `REF=`.
- `npm run dependencias`: las cifras de `limites.json` solo pueden bajar. Se miden por capas, no por archivos, para que dividir un archivo no cuente como empeorar. En `estable-1` había 269 llamadas de una capa a otra superior. Detalle con `-- --detalle`; tras mejorar, `-- --fijar`.
- `herramientas/publicar-beta.sh "qué cambia"`: publica en `/beta/`, con partida y salas propias.
