# El Prado, segunda vuelta: de «correcto» a que deje con la boca abierta

Listón: `docs/INTERIORES.md` y el Banco de España. El reparto de salas, las puertas, las colisiones y los sitios de `src/contenido/museo.js` y `museo_sotano.js` **no se mueven** (la historia y las pruebas dependen de ellos). Cambia todo lo que se ve.

## Lo que ya se ha arreglado en la base
- Los cuadros salían pálidos porque se marcaba el color con `colorSpace`, que three r128 ignora. Es `tex.encoding = THREE.sRGBEncoding`.
- Los muebles salían negros porque textura oscura × color oscuro = negro. La textura es clara y neutra (veta, relieve) y el tono lo pone el color de la pieza. Esto vale para cualquier material nuevo.

## Fallos que quedan, vistos sala a sala
- Bancos que son una caja. Estatuas que son un jarrón torneado. Vitrinas todas iguales con una silueta amarilla dentro.
- Techos del sótano negros, con una mancha curva de luz sobre cada plafón (foco pegado al techo: bajarlo a .6 m del techo y dar luz rebotada con otro flojo cerca del suelo).
- Puertas que son un rectángulo negro o liso, sin marco, hoja, bisagra ni tirador.
- Suelo de cuadritos repetido en todo el sótano. Mesas y armarios de color liso, vacíos.
- La peana del tríptico es un cajón. El almacén de peines tiene un cuadro amarillo liso.
- Salas grandes y vacías: falta lo que hace creíble un museo (rejillas de clima, sondas de humedad, extintor, salida de emergencia, enchufes de suelo, cámaras, cartela de sala, barandilla, papelera, silla del vigilante, folletos).

## Historia del capítulo: «Lo que guarda el Prado»
Cada sala tiene que servir para contarla.
- **Inés Quiroga**, agente del gobierno, contrata a Nico y Vera: bajo el museo, en la Bóveda Cero, hay un archivo de escuchas ilegales sobre medio Madrid, y ella sale en él. Quiere que se **destruya**, no que se robe. No cuenta que también borraría lo que ella hizo.
- **Primer golpe**, de noche, por dentro. Todo sale bien hasta la puerta redonda. Tito Wifi ha preparado el apagado con el horario de invierno y el museo sigue en el de verano: la puerta se rearma con ellos delante. Hay que huir por el museo a oscuras.
- **Entre medias** se compra un sótano junto al museo, una antigua carbonería, y se baja una excavadora por piezas.
- **Segundo golpe**: se taladra por debajo, con ruido, polvo, vigas que ceden y un sismógrafo que no se puede despertar, hasta salir **por el suelo de la bóveda**. Al final se elige: quemar el archivo entero, guardar la página de Inés, o hacer públicas las escuchas.

## Reparto. Cada uno toca solo sus archivos
| Zona | Salas | Archivos |
|---|---|---|
| A | galería, meninas, rotonda, escultura | `muebles.js`, nuevos `noble_*.js`, estatuas |
| B | flamencos, renacimiento, goya, negras, barroco, restauración, almacén | nuevos `alas_*.js`, `montaTriptico` y `ponMarco` de `cuadros.js` |
| C | S1 a S7 (Egipto, Delfín, oficinas, dirección, gas, cuartel, control) | `sotano_antiguo.js`, `sotano_seguridad.js` (S5 a S7), nuevos `bajo_*.js` |
| D | S8 a S12 (láseres, esclusa, puerta redonda, bóveda, túnel) | `sotano_muebles.js`, `sotano_obra.js` (puertas y techos), nuevos `boveda_*.js` |

`muebles_alas.js` ya no existe (cada zona engancha lo suyo desde `salas.js`): la parte de rotonda y escultura la recibe A en `noble_*.js`. Materiales nuevos: en un archivo propio de la zona (`mat_a.js`…), con nombre `ma_…`, `mb_…`, `mc_…`, `md_…`, sin tocar `mat.js`.

## Reglas
- Piezas con `K` (lotes). Nombres exportados únicos en todo el proyecto; nada de `import … as`. Tras cada cambio, `node herramientas/analisis/importes.js` y `npm run -s dependencias`.
- Alta: menos de 120 mallas y 90 000 triángulos a la vista desde cualquier punto. Mínima: la mitad. Entrar, menos de 400 ms.
- 1,3 m libres delante de cada puerta y pasillos de 1,2 m. Lo que se usa hoy tiene que seguir en su sitio (`SITIOS_M`, `SITIOS_S`).
- Nada de marcas, logotipos ni personas reales. Obras: solo históricas de dominio público. Escaneos de esculturas antiguas: solo CC0 o CC BY, con su fila en `docs/CREDITOS.md`, sin cambiar su forma, y como mucho 250 KB cada uno.
- La prueba `museo` tiene que seguir pasando entera.
- **Mirar.** Foto de cada sala desde tres sitios, abrirla, apuntar lo que canta y repetir. Como mínimo tres vueltas por sala.
