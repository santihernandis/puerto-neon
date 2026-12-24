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
- [ ] 2. Dividir `game.js`: estado, guardado, entrada, cámara, conducción, peatones, policía, combate, bucle
- [ ] 3. Bus de eventos y estado con dueño: `escritasDesdeFuera` a 0
- [ ] 4. Romper las dependencias hacia arriba: `haciaArriba` y `parejasMutuas` a 0
- [ ] 5. Fichas de contenido y guía «cómo añadir una pieza»
- [ ] 6. Pasar a módulos de JavaScript (`import`/`export`), posible solo cuando no quedan ciclos

El orden importa: con ciclos, los módulos se cargarían en otro orden y el juego no arrancaría.

## Red de seguridad

- `npm run probar`: 16 pruebas en unos dos minutos (necesita Playwright; `NODE_PATH=$(npm root -g)` si es global).
- `npm run huella`: con el mismo azar, mundo, simulación e imágenes deben ser idénticos a `estable-1`. Durante la reestructuración no se aceptan diferencias. Tras un cambio visual aprobado, se crea otra etiqueta y se usa con `REF=`.
- `npm run dependencias`: las cifras de arriba solo pueden bajar. Detalle con `-- --detalle`; tras mejorar, `-- --fijar`.
- `herramientas/publicar-beta.sh "qué cambia"`: publica en `/beta/`, con partida y salas propias.
