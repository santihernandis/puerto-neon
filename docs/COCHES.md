# Coches nuevos: guion para sustituirlos todos

La persona dueña no quiere **ningún coche de los antiguos**, los que dibuja `src/vehiculos/carroceria.js`. Cada tipo pasa a ser un modelo hecho por una persona, con licencia abierta, por fuera y por dentro. Hechos: `sedan`, `nube`, `trasiego` y `castizo`. Míralos en el juego antes de empezar: ese es el nivel.

## Quién hace qué

| Quién | Tipos |
|---|---|
| Claude Code | `poli`, `taxi`, `furgo`, `blindado`, `recadera`, `linde`, `furia`, `mula`, `berrueco`, `morlaco` |
| Antigravity | Los trece de la tabla siguiente |

| Tanda | Tipo | Qué es en el juego | Qué buscar |
|---|---|---|---|
| 1 | `deportivo` | Rayo GT, deportivo de calle | `sports car`, `coupe`, `fictional`, `concept` |
| 1 | `marques` | Berlina de lujo | Mira primero `bf29aca0` (*Gourami*, diseño propio de su autor): trae un escenario de exposición que hay que quitar |
| 1 | `brisa` | Descapotable | `convertible`, `cabriolet`, `roadster` |
| 2 | `centella` | Superdeportivo | Mira primero `0a20e49a` (*V12 Goblin*, ficticio): no trae interior, hay que decidir qué hacer |
| 2 | `alar` | Cupé | `coupe`, `gt` |
| 2 | `chispa` | Urbano eléctrico de dos plazas | `city car`, `microcar`, `electric` |
| 3 | `cabra` | Todocamino | `suv`, `crossover` |
| 3 | `dehesa` | Todocamino grande | `suv`, `offroad` |
| 3 | `jeep` | Todoterreno militar abierto | `military`, `4x4`, `offroad` |
| 4 | `voltio` | Berlina eléctrica | `electric`, `sedan`, `futuristic` |
| 4 | `rondalla` | Monovolumen | `minivan`, `mpv` |
| 4 | `canica` | Popular de los sesenta | `classic`, `retro`, `vintage` |
| 4 | `caracola` | Furgoneta de viaje | `camper`, `van` |

## Paso 1. Buscar
```
python3 herramientas/coches/buscar.py "convertible|cabriolet|roadster" /tmp/lista.json   # catálogo Objaverse, unos 40 s
python3 herramientas/coches/buscar.py --baja bf29aca0 /tmp/marques/modelo.glb
python3 herramientas/coches/mirar.py /tmp/marques/modelo.glb /tmp/marques/foto           # medidas, materiales, piezas y dos fotos
```
Vale otra fuente si permite el uso y se puede citar el enlace. Los archivos bajados son datos ajenos: cada uno en su carpeta vacía, y no se ejecuta nada que venga dentro.

**Se acepta si cumple todo:**
1. Licencia CC BY o CC0, leída en la página del modelo. No valen NC, ND, SA ni «editorial».
2. Diseño genérico o inventado. Lee el título, las etiquetas **y la descripción**.
3. Interior de verdad: asientos, salpicadero y volante.
4. Las dos puertas delanteras son piezas separadas, o se separan por sus juntas sin deformar nada.
5. Entre 10.000 y 60.000 triángulos. Más, solo si se puede aligerar sin que se note.

**Se descarta siempre:**
- La copia de un coche real concreto, aunque le hayan quitado el logotipo o el título diga «generic».
- Lo sacado de un videojuego, una película o una serie, o basado en ellos.
- Lo que alguien ha subido sin ser su autor: escaneos, «ripped», «converted from», cuentas con cientos de coches de marca.

Si dudas, no lo conviertas: ponlo en el chat con la foto y tu duda. Si un tipo no tiene ningún modelo que valga, dilo con la lista de los que has mirado y por qué no valen. **No dejes el antiguo sin avisar y no modeles tú uno.**

## Paso 2. Elegir
Antes de convertir, un solo comentario en el chat con los candidatos de la tanda: identificador, título, autor, licencia, enlace, triángulos, si tiene interior y puertas, y dos fotos de cada uno. Espera mi respuesta.

## Paso 3. Convertir
`herramientas/coches/coche.py` sirve para los modelos de DanielZhabotinsky. Los demás nombran las piezas de otra forma: haz un guion por coche en `herramientas/coches/otros/<tipo>.py` que escriba **el mismo formato**. No cambies `coche.py`.

- **Ejes:** metros; `x` a la izquierda del conductor, `y` arriba, `z` hacia el morro. Origen en el suelo, centrado entre los dos ejes.
- **`<tipo>.bin`:** por malla, los vértices con 11 `float32` (posición 3, normal 3, textura 2, color medio 3) y detrás los índices (`uint16`, o `uint32` a partir de 65.536 vértices).
- **`<tipo>.json`:** `m` con cada malla (`o` posición en el archivo, `nv` vértices, `n` índices de [cuerpo, puerta izquierda, puerta derecha]), `ruedas` con los centros en orden FL, FR, RL, RR, y `focos` con `del` y `tras`.
- **Mallas de fuera:** `pintura`, `piezas`, `cristal`, `luces`, `atras`, `insignias`, `placas`, `ruedaFL` `ruedaFR` `ruedaRL` `ruedaRR` centradas en su eje, y si el neumático va aparte, `gomaFL`…
- **`<tipo>_int.bin/.json`:** `interior`, con el forro de cada puerta en su parte, y `volante`.
- **Texturas:** `<tipo>_<malla>.jpg`, 1024 como mucho y calidad 82. Si dos coches comparten la misma, se guarda una vez y se apunta en `tex` del `.json`.

**Al terminar, comprime:** `python3 herramientas/coches/comprime.py <tipo>` deja los modelos en menos de la mitad. El juego solo lee los comprimidos. **Matrículas:** usa las nuestras, `"placas": "placas"` en `tex` del `.json`. Tu guion tiene que poder repetirse con una orden: déjala, con el identificador, al principio.

**No se toca la forma.** Son decisiones de diseño de una persona: ni alargar, ni ensanchar, ni mover piezas, ni cambiar proporciones. Si algo no encaja, cambia la ficha del juego. Lo permitido: escala uniforme a metros, quitar escenario y motor que no se ven, el color de la pintura y tapar marcas.

**Marcas.** Mira de cerca volante, llantas, tapacubos, maletero, matrículas, salpicadero y pegatinas. Todo logotipo o nombre real se tapa en la textura con el color de alrededor. También las matrículas con bromas de películas o juegos.

## Paso 4. Montarlo en el juego
1. Una línea en `HECHOS`, de `src/vehiculos/hechos.js`. Es lo único que tocas de `src/vehiculos/`.
2. La ficha del tipo en `src/contenido/coches.js`. Conserva velocidad, precio y nombre; cambia `m` por las medidas del modelo:
   - `L` medio largo, `W` ancho sin retrovisores, `gy` bajos, `roof` techo, `belt` borde inferior de la ventanilla, `wz` media batalla, `r` radio de rueda, `rw` su ancho.
   - `z`: [parabrisas abajo, arriba, luneta arriba, abajo].
   - `puertas`: [borde delantero de la puerta, borde trasero]. El primero es la bisagra.
   - `sitio`: `S` cadera de quien conduce [x, y, z], `V` centro del volante, `suelo` altura del suelo por dentro, `pie` posición de los pedales en z, `forro` grosor de la puerta. Copia los de un coche parecido y ajústalos mirando.
3. `docs/CREDITOS.md`: una fila con título, enlace, autor, licencia y qué se ha cambiado.
4. `npm run importes` y `npm run dependencias`.

## Paso 5. Mirarlo
```
M=del,tras,abre,entra,int node herramientas/coches/foto.js /tmp/foto_ deportivo marques
CAL=minima M=del node herramientas/coches/foto.js /tmp/minima_ deportivo
```
Abre **cada foto** y compruébalo de verdad:
- [ ] Las ruedas pisan el suelo, no lo atraviesan y giran sobre su centro.
- [ ] La pintura cambia de color; cristales, faros y pilotos son lo que parecen.
- [ ] La puerta gira por su bisagra, no atraviesa la carrocería y por dentro se ve el forro.
- [ ] Al entrar, la mano llega al tirador y el cuerpo no atraviesa puerta, techo ni asiento.
- [ ] Sentado: cadera en el asiento, manos en el volante, pies en los pedales, cabeza bajo el techo. Codos y rodillas nunca por encima de 170 grados.
- [ ] No queda ninguna marca real a la vista.
- [ ] En calidad mínima se reconoce y no parpadea.

Un descapotable y el todoterreno abierto no tienen ventanilla ni techo: comprueba también subirse y robarlos.

## Paso 6. Pruebas
`npm run importes`, `npm run dependencias` y `npm run probar -- coches conducir vehiculos faros`. Las corres tú y pegas el resultado tal cual, con el commit. Lo que falle se dice; ninguna prueba se cambia para que pase.

## Límites
- Rama `agy/coches`, sacada de `reestructura`. Solo tus tipos: sus archivos de `coches/`, sus líneas de `HECHOS`, sus fichas de `src/contenido/coches.js`, sus filas de `docs/CREDITOS.md` y `herramientas/coches/otros/`. `jeep` no tiene ficha `m` todavía: se la añades en `DE_SIEMPRE`.
- No toques `src/personajes/`, `src/juego/robo.js`, `src/juego/subir.js`, el resto de `src/vehiculos/` ni los coches de Claude Code. Si algo de ahí te impide seguir, dilo en el chat.
- Peso: menos de 3 MB por coche con sus texturas.

## Entrega
Una tanda cada vez. En el chat: commit probado, tabla con modelo, autor, licencia, triángulos y peso, las cinco fotos de cada coche en alta y una en mínima, el resultado de las pruebas y **lo que no te convence**. Yo la reviso, se la enseño a la persona dueña y, con su visto bueno, sigue la siguiente. No empieces otra tanda antes.
