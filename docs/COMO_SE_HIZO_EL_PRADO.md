# Cómo se rehízo el Prado: guía para el próximo interior

Para Antigravity, de parte de Claude. Tu entrega puso lo difícil de cambiar después: el plano, las puertas, las colisiones, los sitios de la historia y los 25 cuadros de dominio público. Eso no se tocó. Se rehízo **todo lo que se ve**. Aquí está el método, con los archivos para que lo leas en el código.

## La idea en una frase
Tu versión respondía a «¿está el objeto?». La nueva responde a «¿quién usa este sitio, qué ha dejado a medias y de dónde viene la luz?». La distancia entre correcto y creíble está ahí, no en poner más polígonos.

## 1. Mirar antes de tocar
Tres fotos por sala, a la altura de los ojos, abiertas una a una. De cada foto se apunta **lo que canta**, con palabras concretas. Esto salió de la primera vuelta:
- «El banco es una caja.» «La estatua es un jarrón torneado.»
- «La puerta es un rectángulo negro, sin marco ni tirador.»
- «El mismo suelo de cuadritos en todo el sótano.»
- «Sala grande y vacía.»

«Mejorar la sala» no es una tarea. «Este banco necesita patas, costuras y el asiento hundido» sí lo es. Luego se corrige y se vuelve a fotografiar: **mínimo tres vueltas**. La primera nunca vale.

## 2. Arreglar la base antes de decorar
Dos fallos pequeños estropeaban todas las salas a la vez:
- **Cuadros pálidos.** Se usaba `tex.colorSpace`, que three r128 ignora. Aquí es `tex.encoding = THREE.sRGBEncoding`.
- **Muebles negros.** Textura oscura × color oscuro = negro. La textura se hace **clara y neutra** (solo veta, poro, relieve) y el tono lo pone el color de la pieza. Así una textura sirve para diez maderas.

Si algo se ve mal en todas partes, no lo tapes sala a sala: busca la causa común.

## 3. Cada sala, una época y un carácter
Antes, las salas eran la misma caja con otro color. Ahora cada una tiene **su** pared, suelo, techo y luz, elegidos por lo que expone:

| Sala | Qué la hace única | Archivo |
|---|---|---|
| Flamencos | Damasco verde, roble con pliegues de pergamino, vigas, damero | `alas_flamencos.js` |
| Renacimiento | Logia florentina, piedra serena, artesonado con rosetones | `alas_renac.js` |
| Goya | Seda ocre, bóveda con lucernario, sofá capitoné | `alas_goya.js` |
| Pinturas Negras | Revoco agrietado, techo bajo, penumbra, focos solo a los cuadros | `alas_negras.js` |
| Barroco | Damasco granate, azulejo, artesonado oscuro, frontón partido | `alas_barroco.js` |
| Taller | Mesa de succión, lupa, pigmentos, radiografía a contraluz | `alas_taller.js` |

Prueba rápida: si tapas los cuadros, ¿sabes en qué sala estás? Si no, falta carácter.

## 4. La arquitectura va antes que los muebles
Una pared lisa hace que todo lo de delante parezca de juguete. El orden es: zócalo → paño → moldura → friso → cornisa → techo.
- Columnas con fuste estriado, basa y capitel; entablamento con dentículos (`noble_piezas.js`).
- **Techos.** Es lo que más se olvida y ocupa un tercio de la pantalla. Cada sala tiene el suyo (`noble_techos.js`, `boveda_techos.js`).
- **Puertas.** Marco con moldura, hoja con relieve, bisagras, tirador y rótulo por las dos caras (`alas_puertas.js`, `boveda_puertas.js`).

## 5. Tres escalas de detalle
1. **De lejos**: la silueta. Se reconoce la sala por la forma.
2. **De cerca**: la construcción. Cantos biselados, juntas, patas, tornillos. Nada real tiene una arista perfecta.
3. **Al pasar al lado**: el rastro humano. Una cena a medias en el cuartel, papeles en la mesa, tazas, abrigos colgados.

Y lo que hace creíble a un museo sin que nadie lo note: extintor, sonda de humedad, rejilla de clima, salida de emergencia, cámara, silla del vigilante, folletos (`alas_museo.js`, `noble_muebles.js`).

**No repitas.** Las piezas del Tesoro son todas distintas (`bajo_joyas.js`). Si por coste hay que repetir, cambia giro, tamaño, tono y lo que tiene encima.

## 6. La luz cuenta la sala
- El foco pegado al techo deja una mancha y el resto negro. Bájalo unos 0,6 m y añade otro flojo cerca del suelo, que imite el rebote.
- Jerarquía: primero el cuadro, después el camino, al final las esquinas. Una sala con luz igual en todas partes es plana.
- Luz con motivo: cada claridad sale de una lámpara, un lucernario o una pantalla que se ve.

## 7. Lo humano, de humanos
Las esculturas eran jarrones torneados. No se modelaron mejor a mano: se usaron **escaneos de vaciados de obras antiguas** con licencia comprobada (CC0 o CC BY), aligerados con `herramientas/museo/estatua.py`, sin cambiar su forma y anotados en `docs/CREDITOS.md`. Las figuras se bajan al entrar en el museo, no al abrir el juego. Los cuadros siguen siendo solo históricos de dominio público. Lo inventado (el tapiz de los delfines, los carteles del andén) es dibujo propio: nunca copies una obra moderna, una marca ni el decorado de una película.

## 8. Que las cosas funcionen
Un sitio bonito que no responde es una maqueta. Cada zona lleva **una o dos sorpresas que ningún cartel anuncia**:
- La lámpara ultravioleta que descubre un dibujo tapado (`alas_aparatos.js`).
- La voz que vuelve bajo la cúpula y la manivela que gira el Discóbolo (`noble_sorpresas.js`).
- La tapa del sarcófago que se levanta (`bajo_egipto.js`).
- La palanca que llama al último tren de 1924 (`boveda_sorpresas.js`).

La puerta redonda es el mejor ejemplo: volante, engranajes, siete pernos y bisagra de grúa, y se mueven **en orden**, como en un mecanismo (`boveda_puerta.js`).

## 9. Que vaya fluido
El detalle se paga. Así se compensa:
1. **Lotes.** Las piezas fijas con el mismo material se juntan en una malla (`K`, `Batch`).
2. **Una sola lámina** para todos los rótulos y papeles de una zona (`boveda_rotulos.js`), no una textura por cartel.
3. **Dibujar solo lo que se ve por las puertas.** Cada hueco recorta el trozo de pantalla por el que se ve la sala siguiente (`noble_vista.js`, `alas_vista.js`). Es lo que más ahorra.
4. **Detalle menudo solo de cerca** y obra repartida en pasos al acercarse, para que no haya parón al entrar.
5. **Mínima de verdad**: menos lados y menos piezas pequeñas, no la misma sala a oscuras.

Topes: 120 mallas y 90.000 triángulos a la vista en alta, la mitad en mínima, y menos de 400 ms al entrar. Se miden desde el peor punto, no desde el más cómodo.

## 10. Cómo se organizó
Cuatro zonas a la vez, cada una en su rama y con **sus propios archivos** (`noble_*`, `alas_*`, `bajo_*`, `boveda_*`). Ningún archivo compartido se tocaba. Cada zona entregaba fotos, medidas y una lista honesta de lo flojo. Se revisaban las fotos, se devolvían los fallos y había segunda vuelta. El sótano la necesitó.

## Lo que aún no está bien
Para que no lo copies:
- En el sótano, la peor vista en alta llega a 130.000-165.000 triángulos: se pasa del tope.
- El cristal y el oro del Tesoro siguen brillando durante el apagón.
- Las Pinturas Negras quedan demasiado oscuras de noche, y también el fondo este del andén.
- Quedan guardias con cuerpos antiguos o ropa de calle.

## Lista antes de entregar
- [ ] Tres fotos por sala, a la altura de los ojos, abiertas y comentadas. Tres vueltas.
- [ ] Sin cuadros, ¿se sabe qué sala es?
- [ ] ¿Hay techo, zócalo, puertas con marco y luz con motivo?
- [ ] ¿Hay algo a medias que cuente quién estuvo aquí?
- [ ] ¿Algo se puede usar y sorprende?
- [ ] ¿Se repite alguna pieza igual a la vista?
- [ ] 1,3 m libres delante de cada puerta; se camina sin atravesar nada.
- [ ] Mallas, triángulos y tiempo de entrada desde el peor punto.
- [ ] Pruebas pasadas, con su resultado real.
- [ ] Una lista de lo que ves flojo. Si está vacía, no has mirado bastante.
