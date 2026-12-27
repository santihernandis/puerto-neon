# Encargo: el Museo del Prado por dentro

Responsable: Antigravity. Rama `agy/museo`, sacada de `reestructura`. La persona dueña quiere el nivel de detalle del Banco de España y que **la sorprenda**. Lee antes `docs/INTERIORES.md`, `docs/BANCO.md` y `docs/CASAS.md`, y recorre el banco por dentro con `herramientas/banco/foto.js`.

## Qué se pide
- Una **versión reducida** del museo: el de verdad es demasiado grande. **Diez salas como mínimo**, además de vestíbulo, pasillos y zonas de personal. No se copia el plano real sala por sala: se recoge su carácter (rotonda de entrada, galería larga con bóveda y luz cenital, salas de color, sala ovalada).
- **Los cuadros históricos están en las paredes**, reconocibles y con buena resolución.
- Hoy el museo es una sola sala de 32 × 16 m con dibujos abstractos (`src/juego/interiores.js`, rama `prado`). Se sustituye entera. El exterior ya está hecho y no se toca (`src/mundo/museo_estacion.js`).

## Cómo se hizo el banco
**No se descargó ninguna textura ni ningún modelo.** Todo sale de código. Lo que hace que quede bien:

1. **Primero el plano y la historia, luego los muebles.** `src/contenido/banco.js` tiene salas, puertas, controles y sitios importantes con medidas reales. Se cerró antes de modelar nada, y cada sala tiene dueño, manías y algo que descubrir.
2. **Materiales pintados con código.** `canvasTex` dibuja mármol con vetas, nogal, capitoné, hormigón o vidriera, con ruido, juntas, zócalo y desgaste, y siempre con semilla fija (`seeded`). Ejemplos: `patio_mat.js`, `oficinas_muebles.js`.
3. **Formas de verdad.** Columnas, copas y lámparas por torno (`K.torno`), molduras corridas, geometría unida (`K.geo`). La caja lisa solo se usa donde el objeto es una caja.
4. **Todo lo escrito se lee.** Papeles, rótulos y pantallas se dibujan en unas pocas láminas grandes (`K.hojas`, `patio_papel.js`): cien papeles cuestan un dibujo.
5. **Luz con origen.** `src/motor/luz_sala.js` calcula al entrar un mapa con lo que alumbra cada lámpara y lo que tapan paredes y muebles. Después cuesta lo mismo un foco que cientos: el banco tiene 349. Cada foco está donde se ve una lámpara, y por la claraboya entra el sol según la hora.
6. **Vida.** Hay gente con recorrido, oficio, frases y reacciones (`patio.js`, `oficinas_gente.js`), y casi todo lo que se ve se puede usar.
7. **Fotos y repetir.** Cada zona se miró a la altura de los ojos y se rehízo lo que cantaba.

Lo que hace que vaya fluido:

1. **Lotes.** Cada pieza cae en el lote de su sala y su material (`kit.js`), así que miles de piezas salen en pocos dibujos.
2. **Solo se dibuja lo que se puede ver.** `veSalas` va de puerta en puerta y apaga las demás salas. Dentro tampoco se dibujan la calle ni los otros locales.
3. **Pocas texturas y compartidas.** Lo que se mueve, y solo eso, va suelto.
4. **Mitad de detalle en `gfx.low`** y materiales más baratos.

Medido hoy en alta: el patio de operaciones, la sala más cargada de las medidas, 89 dibujos y 150 000 triángulos desde la entrada y 67 y 149 000 desde el centro; en el sótano, junto a la cámara, 35 y 46 000. Crear el banco entero cuesta 1,4 s en el contenedor de pruebas, sin tarjeta gráfica.

## Los cuadros: la única excepción a «todo por código»
- Obras **de dominio público**, con autores muertos hace siglos. Reproducciones libres, por ejemplo de Wikimedia Commons. Comprueba en la ficha de **cada** archivo que la foto también sea de dominio público o CC0, y apunta en `docs/CREDITOS.md` título, autor, enlace y licencia. Si hay duda, esa no entra. Commons limita las descargas seguidas: de una en una y con pausa.
- Propuesta para repartir; confirma en el plan cuáles has encontrado:
  - Velázquez: *Las meninas*, *Las hilanderas*, *La rendición de Breda*, *El triunfo de Baco*.
  - Goya: *El tres de mayo*, *El dos de mayo*, *La familia de Carlos IV*, las dos *Majas*, y en sala aparte las Pinturas negras (*Saturno*, *Perro semihundido*, *Duelo a garrotazos*).
  - El Bosco: *El jardín de las delicias*, como tríptico con alas que se mueven. Brueghel: *El triunfo de la Muerte*.
  - El Greco: *El caballero de la mano en el pecho*, *La adoración de los pastores*. Tiziano: *Carlos V en Mühlberg*.
  - Rubens: *Las tres Gracias*. Van der Weyden: *El descendimiento*. Fra Angelico: *La Anunciación*. Durero: *Autorretrato*. Patinir: *El paso de la laguna Estigia*.
- **Tamaño real y proporción real**, sin recortar ni deformar: *Las meninas* mide 3,18 × 2,76 m y tiene que imponer. Marcos modelados, no pintados. Ninguna obra tapada ni a oscuras.
- WebP: 1600 px de lado mayor para las cinco o seis estrellas, 1024 el resto; 512 en `gfx.low`. Menos de 6 MB en total. Se cargan por salas al acercarse y se liberan al salir del museo (`dispose`). Mientras llega, se ve el marco con su lienzo en tono neutro.
- Las cartelas y la audioguía las escribes tú: no copies textos de la web del museo ni de libros. Tampoco su logotipo, su folleto ni su plano.
- El cartel de entrada dice que las obras son inventadas (`src/contenido/cartas.js`, `prado`): cámbialo.

## Para sorprender
Son ideas, no una lista obligatoria. **Trae al menos tres tuyas** en el plan.
- La luz cenital de la galería cambia con la hora y las nubes; de noche, el museo cerrado con linternas.
- Al acercarte a un cuadro, la cámara se aproxima, cruje la tarima y la audioguía comenta un detalle que se puede buscar.
- Taller de restauración con un cuadro a medio limpiar; almacén con peines que se sacan y se empujan.
- Copista que pinta delante de una obra y avanza con las horas; excursión de colegio; vigilante que se duerme.
- Entrar de noche: rondas, sensores y una obra que se puede robar. Reutiliza el sigilo del banco.

## Límites
- **Tuyo:** `src/juego/museo/`, `src/contenido/museo.js`, `museo/` (imágenes), `herramientas/museo/`, `herramientas/pruebas/casos/museo.js`, y las líneas del Prado en `interiores.js`, `acciones.js`, `robos.js`, `vecinos.js` y `cartas.js`.
- **No toques** `src/personajes/`, `src/vehiculos/`, `src/juego/robo.js`, `src/juego/subir.js` ni `herramientas/pruebas/casos/conducir.js`: están en uso.
- El encargo de Anselmo (`src/historia/vecinos/anselmo.js`) pasa por el museo: tiene que seguir funcionando.
- Presupuesto en alta desde cualquier punto: 150 dibujos y 200 000 triángulos. En mínima, la mitad de detalle.

## Entrega
1. **Plan en el chat**: historia, planta con medidas y las diez salas o más, qué cuadro va en cada una y con qué licencia, sorpresas y archivos. Espera mi respuesta antes de construir.
2. **Dos salas terminadas**, la galería central y la de *Las meninas*, con seis fotos en alta a la altura de los ojos, de día y de noche, y una en mínima. Se las enseño a la persona dueña.
3. Con su visto bueno, el resto, en entregas de dos o tres salas.
4. La prueba entra, recorre todas las salas diez segundos sin pausa cada una, usa las acciones, sale y comprueba que se libera la memoria. La ejecutas tú, junto con `banco`, y pegas el resultado.
