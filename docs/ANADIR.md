# Cómo añadir una pieza

Los datos están en `src/contenido/`; cada misión y cada vecino, en su propio archivo. Al terminar, `npm run probar -- fichas` dice si falta algo (menos de un minuto) y `npm run probar` pasa todo.

Un archivo nuevo hay que añadirlo a `src/main.js`, junto a los de su tipo. Los `import` y `export` no se escriben a mano: usa el nombre que necesites y pasa `npm run importes`, que pone las líneas y avisa si algo choca.

| Quiero añadir… | Dónde | Además |
|---|---|---|
| Vehículo | `src/contenido/vehiculos.js` | Si no se parece a un coche normal, su modelo en `src/vehiculos/modelos.js`. Con `price` sale solo en Autos Goya |
| Arma | `src/contenido/armas.js` | Su modelo en `GUNS` (`src/juego/armas.js`). Con `mostrador` sale sola en la armería |
| Ropa | `src/contenido/ropa.js`, al final | Nada |
| Artículo de una tienda | `src/contenido/cartas.js` | Nada |
| Local | `src/contenido/locales.js` (y su botín en `LOOT`) | Su interior en `src/juego/interiores.js`. Si vende algo especial, una función en `src/interfaz/tiendas.js` |
| Negocio | `src/contenido/negocios.js` | Nada |
| Personaje | `src/contenido/personajes.js` | Su cara en `src/personajes/rostro.js` |
| Vecino con historia | `src/historia/vecinos/<nombre>.js` | El personaje, como arriba |
| Misión | `src/historia/misiones/NN-nombre.js` | Las misiones van en el orden de `src/main.js` |
| Botón de acción en la calle | `aporta('acción en la calle', …)` desde la pieza nueva | Nada |

## Una misión

```js
'use strict';
mision({ name: '13 · El recado', pay: 500, brief: 'Lo que se lee antes de aceptar.',
  duo: true,                                    // van Nico y Vera; quítalo si va una sola persona
  intro: [['chata', 'Tengo un recado.', 'calido'], ['nico', 'Dispara.']],   // [quién, qué dice, emoción]
  start(m) { m.target = place('mercado'); },    // m es la libreta de la misión; target, la marca del mapa
  text: m => 'Ve al mercado',                   // objetivo en pantalla
  update(m, dt) { if (P.inside && P.inside.id === 'mercado') return true; },   // true: superada; un texto: fallida, con el motivo
  end(m) {},                                    // opcional: recoger lo que se haya puesto
  outro: [['chata', 'Muy bien.', 'alegre']] });
```

Ayudas en `src/historia/ayudas.js`: `place(id)`, `S_(calle, fracción, lado)`, `gang([[x, z]])`, `endGang(m)` y `bar(0…1)`.

## Cuidado con

- **Lo que se guarda por número** (ropa, gatos de cristal, misiones): añade siempre al final, o las partidas guardadas cambiarán de contenido.
- **Los identificadores** (`id`) de locales, vecinos y negocios: no se renombran, porque están en las partidas guardadas.
- **Las calles** se nombran por sus dos extremos, como `'SOL CAL'`. La lista está en `NODES`, en `src/mundo/madrid.js`.
