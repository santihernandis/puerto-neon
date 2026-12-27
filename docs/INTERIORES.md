# El listón de los interiores

El nivel es el del **Banco de España** (`docs/BANCO.md`) y las **tres casas** (`docs/CASAS.md`). Antes de empezar uno nuevo hay que verlos por dentro (`herramientas/casas/foto.js`, `herramientas/banco/foto.js`) y leer `src/juego/casas/latina_piso_cocina.js` entero. Si al poner tu foto al lado de la de La Latina se nota cuál es la buena, no está terminado.

## Lo que se devuelve sin discutir
- Una sala genérica con el color cambiado. Cada tipo de local tiene **planta, techo, luz, mostrador y recorrido propios**.
- Cajas de color liso que «representan» cosas: un libro, una hogaza, un melón y un ramo se modelan como tales.
- Paredes, suelos o muebles de un solo color. Todo lleva su material: azulejo con junta, madera con veta, yeso con desgaste.
- Un letrero, pantalla, etiqueta o papel en blanco.
- Un dependiente quieto detrás de una barra y nadie más.
- Algo que se ve y no se puede usar ni tiene una frase.

## Lo que tiene que tener
1. **Historia.** Quién lo lleva, desde cuándo y qué manía tiene. Se escribe antes de modelar y se nota en los objetos.
2. **Medidas de verdad.** Un local de barrio tiene de 4 a 6 m de fachada y techos de 2,8 a 3,6 m. Nada de salas de 14 por 12 medio vacías. Persona 1,75; mostrador 1,05; mesa .75; asiento .45; puerta 2,1; paso libre de .9.
3. **Zonas.** Escaparate visto desde dentro, venta, detrás del mostrador y trastienda o almacén con puerta que se abre.
4. **Género de verdad.** Formas propias (torno, geometría unida), repetidas con variación de tamaño, giro y color. Estanterías llenas y algo desordenadas, precios legibles.
5. **Luz creíble.** Entra por el escaparate según la hora; cada foco sale de una lámpara visible; de noche cambia el ambiente.
6. **Vida.** Quien atiende trabaja (corta, repone, cobra, barre) y hay de uno a tres clientes con recorrido y conversación. Se puede robar y reaccionan.
7. **Al menos seis cosas que hacer** con su animación, además de comprar, y **dos sorpresas** que no se cuentan en ningún cartel.
8. **Sonido** propio: campanilla, cámara frigorífica, horno, radio con música original.

## Cómo se construye
- Con el juego de piezas del banco (`src/juego/banco/kit.js`): lotes, `K.torno`, `K.geo`, `K.hoja`, `K.foco`. No con cajas sueltas (`bx`), que además cuestan un dibujo cada una.
- Un archivo por local, partido si pasa de unas 300 líneas. Se carga al entrar y se vacía al salir.
- En alta, menos de 120 mallas y 90 000 triángulos; en `gfx.low`, la mitad de detalle. Entrar tarda menos de 400 ms.
- Todo inventado: ni marcas, ni logotipos, ni personas, ni locales existentes copiados. Excepción: el museo y sus cuadros históricos, según `docs/MUSEO.md`.

## Cómo se entrega
1. **Primero el plan**, en el chat: historia, planta con medidas, lista de objetos, acciones y sorpresas. Se espera respuesta.
2. **Un solo local**, terminado. No se empieza el segundo hasta que la persona dueña haya aprobado el primero.
3. **Fotos en alta**: seis como mínimo, a la altura de los ojos, de día y de noche, y dos con la cámara del juego. Más otra en mínima.
4. La prueba entra en el local, **deja correr el juego dentro al menos diez segundos sin pausa**, usa cada acción, sale y comprueba que se vacía.
