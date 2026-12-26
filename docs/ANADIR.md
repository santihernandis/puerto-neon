# Cómo añadir una pieza

Los datos están en `src/contenido/`; cada misión y cada vecino, en su propio archivo. Al terminar, `npm run probar -- fichas` dice si falta algo (menos de un minuto) y `npm run probar` pasa todo.

Un archivo nuevo hay que añadirlo a `src/main.js`, junto a los de su tipo. Los `import` y `export` no se escriben a mano: usa el nombre que necesites y pasa `npm run importes`, que pone las líneas y avisa si algo choca.

| Quiero añadir… | Dónde | Además |
|---|---|---|
| Coche de calle | `src/contenido/coches.js` | Una ficha con medidas, colores, `trafico` y `price`: el taller (`src/vehiculos/carroceria.js`) lo dibuja, circula, se vende y sale en Probar misiones → Coches |
| Vehículo | `src/contenido/vehiculos.js` | Si no se parece a un coche normal, su modelo en `src/vehiculos/modelos.js`. Con `price` sale solo en Autos Goya |
| Arma | `src/contenido/armas.js` | Su modelo en `GUNS` (`src/juego/armas.js`). Con `mostrador` sale sola en la armería |
| Ropa | `src/contenido/ropa.js`, al final | Nada |
| Artículo de una tienda | `src/contenido/cartas.js` | Nada |
| Local | `src/contenido/locales.js` (y su botín en `LOOT`) | Su interior en `src/juego/interiores.js`. Si vende algo especial, una función en `src/interfaz/tiendas.js` |
| Negocio | `src/contenido/negocios.js` | Nada |
| Personaje | `src/contenido/personajes.js` | Su cara en `src/personajes/rostro.js` |
| Prenda o corte de pantalón | `src/personajes/vestuario.js` | Una capa con `tubo` o `paño`; quién la lleva, en `prendas()` de `persona.js` y en `LOOKS` |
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

## Un habitante, un motivo o un suceso

Todo está en `src/contenido/habitantes.js`:

- **Oficio** (`HABITANTES`): nombre, frase, cuánto abunda, horario, peso de cada motivo y rasgos. Aparece solo por la calle.
- **Motivo** (`MOTIVOS`): ritmo, qué hace al parar y frases que lo delatan. Una actividad nueva necesita su postura en `vida_calle.js` (`PARADA` y `POSES`).
- **Suceso** (`SUCESOS`): gravedad de 0 a 5 y alcance. Desde cualquier capa: `avisa('suceso', 'choque', x, z, { autor: false })`. La reacción se decide en `percepcion.js`.

La memoria (`memoria.js`) guarda como mucho 10 recuerdos graves durante 10 minutos, ligados al barrio y a la ropa.

## Un barrio con planta real

`herramientas/datos/latina.py` convierte edificios de OpenStreetMap (descargados de Overture Maps) en `src/contenido/barrio_latina.js`: contorno, plantas, medianeras, tejado y choques. `src/mundo/latina.js` los levanta. Para otro barrio: nuevas zonas en `ZONAS`, su archivo de datos y sus reglas de fachada. Mantén la atribución ODbL.

## Relieve

La lógica del juego es llana: coloca las cosas con «y» medida desde el suelo y el relieve se suma solo. La geometría añadida a `city` antes de terminar `initGame` se moldea al terreno (`aplicaRelieve`); lo que se añade a `scene` sube al dibujarse, según su posición. Si algo ya trae su altura definitiva, márcalo con `userData.fijo = true` (en `city`, `'abs'`). Para dibujar por tu cuenta, usa `alturaDe(x, z)`. Una plaza nueva que deba ser llana va en `explanadas()`. `herramientas/datos/relieve.py` recalcula las cotas. `isWater` significa «fuera de la ciudad» (incluye la playa); el agua de verdad es `enMar`.

## Suelos

`src/motor/pavimentos.js` tiene los pavimentos (`PIEZAS`): cada uno es una función que da altura y color, y de ahí salen la textura y su relieve. Para añadir uno, crea su ficha y asígnalo a un barrio en `ACERAS_` o `PEATON` (`src/mundo/calzada.js`). La calzada va hundida `HONDO` metros: `hundido(x, z)` dice cuánto baja en un punto y `enVia(x, z)` si es calzada. Lo que se pinte en `asphalt`, `marks` o `calco` sobre una calle baja solo. El desgaste (parches, grietas, tapas, baches, badenes) está en `src/mundo/firme.js`.

## Fluidez: lo que tapan los edificios

`src/motor/compacta.js` adelgaza al final de la carga las mallas fijas (`city`, interiores): cada vértice una vez, con índice, y normales y colores en enteros. Si algo fijo necesita cambiar sus vértices después, hazlo antes de `aplicaRelieve()` o no lo cuelgues de `city`. Para meter una caja en un lote usa `cuboDe(w, h, d)`, no una geometría nueva. La prueba `memoria` vigila el total.

`src/motor/oclusion.js` no dibuja lo que queda detrás de las casas. Tapan los obstáculos con `opaco` (su altura maciza): ponlo solo en edificios cerrados, nunca en arcos o soportales. Lo que se añada a `city` o lleve `userData.fijo` participa solo si no se mueve. La prueba `oclusion` compara la imagen con y sin ello.
Si la casa no es rectangular, añade `planta` (sus anillos de puntos) junto a `opaco`: es lo que se usa para saber qué tapa. Para paredes y piezas mates usa `matMate(...)` en vez de `std(...)`: en calidad media se ahorra los reflejos.

## Una sala o un control del banco

Todo sale de `src/contenido/banco.js`. Una sala nueva en `SALAS` (sus medidas y su altura) y la puerta que la une a otra en `PUERTAS_B` bastan para que tenga paredes, suelo, luz, camino para los vigilantes, sitio en el minimapa y hueco para la cámara. Las salas no pueden solaparse en planta aunque estén a distinta altura. Los muebles van en `src/juego/banco_muebles.js`. Prueba: `node herramientas/pruebas/probar.js banco`.

## Calles, carriles y aparcamiento

Cada calle se declara con `street(nombre, tipo, nodos)` en `src/mundo/madrid.js`. El tipo sale de `TIPOS`: carriles por sentido, mediana, anchura del aparcamiento y de la acera, y si es de sentido único. De ahí salen la calzada, la pintura, las plazas, el tráfico y por dónde anda la gente. En una calle de sentido único se circula en el orden en que se escriben los nodos; comprueba con la prueba `escala` que ningún cruce quede sin salida.

Los nodos y los monumentos se escriben en coordenadas del plano. `alMundo(x, z)` las lleva al mundo y `alPlano(x, z)` hace lo contrario. El Retiro, la base, el aeródromo y la isla no crecen: van en coordenadas del mundo.

## Vehículos: subir, puertas y luces

- `subeA(c)` hace la entrada completa; `enterCar(c)` es inmediata y es la que usan misiones y pruebas.
- `abre(c, lado)` y `cierra(c, lado)` valen para cualquier coche con ficha `m`. La puerta se recorta de la carrocería, así que un modelo nuevo no necesita nada más que `puertas` en su ficha.
- Los faros se localizan solos a partir de la pieza `luz` del modelo: lo rojo de atrás es piloto y lo claro de delante, faro.
- `golpeado(c, velocidad)` decide la reacción de quien conduce; el carácter está en `TEMPLE`.

## Semáforos

Salen solos (`src/mundo/semaforos.js`) en todo cruce sin glorieta al que llegan coches por dos o más calles, si se juntan tres, o dos con una de sentido único. Al añadir una calle en `madrid.js` no hay que hacer nada más. `luzDe(nodo, calle)` dice qué luz ve quien llega; `espera()` en `trafico.js` decide si se para: rojo, glorieta ocupada o calle de salida llena.

Los peatones tienen su propio turno, con todos los coches en rojo, cuando alguien lo pide (`pidePaso`, `pasoAbierto`). Quien cree o quite gente en la calle debe preguntar antes a `enPantalla(x, z)`: nadie aparece ni desaparece a la vista. Los vecinos que se alejan pasan a transeúntes sencillos (`deLejos`) y al revés (`deVerdad`).

## Voces
Las frases se graban antes y se guardan en `voces/<quien>_<clave>.mp3`; el juego las baja de una en una. Al añadir o cambiar una frase:
1. `node herramientas/voces/frases.js > frases.json` saca todas las frases habladas del código.
2. `python herramientas/voces/graba.py` graba solo las que faltan y comprueba con un reconocedor que se entienden. Las voces y su carácter están en `reparto.py`.
3. `python herramientas/voces/empaqueta.py tomas frases.json` escribe los mp3 y `src/contenido/voces.js` (duración y movimiento de labios).
4. `node herramientas/pruebas/casos/voces.js` avisa si alguna frase se ha quedado sin audio.

Una frase sin audio no rompe nada: sale solo el texto. Las cifras cuentan como `#`, así que un importe variable comparte grabación.

## Descargar lo que no se ve
`src/vehiculos/olvido.js` quita lo que lleva 10 s sin verse. Un vehículo que deba volver a su sitio se crea con `ponPuesto`; el que use una misión tiene que estar referenciado por ella.

## Combate y detención
- `src/personajes/cobertura.js`: quien dispara llama a `tirotea(k, dt, { arma, dano, acierto, rafaga, cada })` cada fotograma y el módulo decide si va, se esconde, asoma o avanza (`k.cob.modo`).
- `src/juego/detencion.js`: `alto(k)` dice si un agente da el alto en vez de disparar; `rendicion` lleva los pasos del jugador (`DET.r`).
- `src/juego/registro.js`: al caer alguien armado se emite `cae armado`; lo que suelta se decide ahí.
- Los gritos están en `src/contenido/gritos.js` y se graban como cualquier otra voz.
