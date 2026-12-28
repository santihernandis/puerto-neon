# Armas y armería: encargo

Santi quiere un juego de armas detallado, una armería a la que apetezca ir y un menú para elegir y comprar.
Lo hace Antigravity en la rama `agy/armeria`, sacada de `reestructura`. Lo revisa Claude y lo aprueba Santi, entrega a entrega.

## Reglas de diseño
- **La inspiración es la idea, no la copia.** De las armerías de los juegos de mundo abierto tomamos cómo funcionan: paredes llenas, vitrinas, coger el arma y verla de cerca, comparar datos, comprar munición y accesorios, probarla en una galería de tiro. El local, el rótulo, la distribución, el dependiente, los iconos y los textos son nuestros: es la **Armería El Trueno**, un negocio viejo de Madrid.
- **Nada copiado de otro juego:** ni modelos, ni texturas, ni iconos, ni sonidos, ni nombres. Una licencia libre en un repositorio no basta si el archivo sale de un juego comercial: busca el origen.
- **Sin marcas ni nombres reales de armas.** Nombres inventados. Si un modelo trae un logotipo o un grabado, se tapa.
- **El diseño hecho por una persona no se modifica.** Se escala, se orienta, se recolorea y se tapan marcas. Si no encaja, cambia lo nuestro.
- Es un juego: los textos dan daño, alcance o cadencia, nunca cómo funciona, se monta o se modifica un arma de verdad.

## Entrega 1: buscar modelos. Sin tocar `src/`
Busca en GitHub (tu entorno no llega a otros sitios). Tres pistas **sin comprobar**: `Touhid-HZ/shooter-asset-library`, `Godot-Dojo/Deprecated-Godot-XR-Weapons` y los paquetes de Quaternius y Kenney. La primera no declara una licencia reconocible: mira la de cada archivo.

Tabla en `docs/ARMAS_FUENTES.md`, una fila por candidato: foto, autor, enlace al original, licencia leída en la fuente, triángulos, peso, y si las piezas móviles (cargador, corredera, cerrojo) van separadas. Descarta lo que no tenga autor o licencia claros.

**Que parezcan de la misma familia:** mejor un solo autor o dos con el mismo acabado que diez estilos mezclados. El nivel de detalle lo marcan los coches nuevos y el museo, no los muñecos de bloques.

Hacen falta unas 16:
| Familia | Cuántas |
|---|---|
| Pistolas | 3: ligera, pesada, revólver |
| Subfusiles | 2 |
| Escopetas | 2: de corredera y de dos cañones |
| Fusiles | 4: compacto, de asalto, de batalla, clásico de madera |
| Precisión | 2: de cerrojo y semiautomático |
| Cuerpo a cuerpo | 2, además del bate |
| Pesadas | las que ya hay: granada y lanzacohetes |

**Para aquí y enseña la hoja de fotos.** Santi elige.

## Entrega 2: las armas en el juego
- Hoy se dibujan por código en `GUNS` (`src/juego/armas.js`) y sus datos están en `WEAPONS` (`src/contenido/armas.js`). `weaponModel(k)` devuelve el grupo con la boca del cañón en `userData.muz`: **mantén ese contrato**, lo usan combate, policía, robos, cinemáticas y el modo en línea.
- **No cambies las claves actuales** (`pistola`, `escopeta`, `metra`, `bate`, `fusil`, `franco`, `granada`, `cohete`): están en las partidas guardadas y en las misiones. Añade claves nuevas.
- Un solo archivo comprimido, como `coches/` y `gente/`, que se carga cuando hace falta. Presupuesto: 2,5 MB en total; en la mano, hasta 6.000 triángulos en alta y 1.500 en baja. En la calle, la versión ligera.
- Las manos agarran donde toca: la derecha en la empuñadura, la izquierda en el guardamanos. Codos y rodillas nunca pasan de 170 grados.
- Cada arma se distingue al usarla: retroceso, cadencia, sonido propio (sintetizado en `src/motor/audio.js`), fogonazo y casquillo.

## Entrega 3: la armería
- Local propio en `src/juego/armeria/`, con un archivo por parte. Guía obligatoria: `docs/COMO_SE_HIZO_EL_PRADO.md` y `docs/INTERIORES.md`. La versión de ahora, cajas de colores en `src/juego/interiores.js`, desaparece.
- **Zonas:** fachada y escaparate con reja; sala con paredes de fusiles en soportes de madera; mostrador de cristal con las pistolas iluminadas por dentro; banco de taller con herramientas y piezas; rincón de ropa y chalecos; trastienda con jaula; galería de tiro de tres calles con dianas que se mueven.
- **Vida:** un dependiente con cara, nombre y carácter, que comenta lo que miras. Suelo gastado delante del mostrador, serrín, facturas pinchadas, un transistor, un calendario, un gato si cabe. Una sorpresa que haga algo.
- Lo que cuelga en la pared es lo que se vende: si la compras, el hueco queda vacío.
- **Primero una sola pared y el mostrador, terminados del todo.** Fotos y a esperar. Después, el resto.

## Entrega 4: comprar y elegir
- **Mirar:** te acercas a un arma y se resalta. Pulsas y la cámara va a ella; se gira con el dedo.
- **Ficha:** nombre, precio, y daño, alcance, cadencia y cargador en barras, comparadas con la que llevas.
- **Comprar:** arma, munición, silenciador, mira, cargador largo, linterna y cuatro acabados de color. Cada accesorio se ve en el modelo.
- **Probar:** en la galería, antes de pagar, con munición que no se gasta.
- **Selector en la calle:** ahora solo se pasa a la siguiente (`src/juego/jugador.js:191`). Con 16 armas hace falta una rueda por familias: mantener pulsado el botón ARMA, arrastrar y soltar. En ordenador, mantener una tecla. Una pulsación corta sigue haciendo lo de ahora.
- **Primero el móvil en horizontal:** botones de 44 px como mínimo y textos que no se corten.
- Las partidas guardadas siguen valiendo. Los precios suben por escalones y se compran con lo que dan las misiones.

## Cómo se entrega
Una entrega, un mensaje en el chat, con fotos en `?calidad=media` desde la altura de los ojos. Míralas antes de mandarlas y di qué es lo más flojo. Lo que no hayas ejecutado, márcalo sin probar.
Pruebas nuevas en `herramientas/pruebas/casos/armeria.js`: comprar cada arma, quedarse sin dinero, llevarla puesta tras guardar y cargar, la rueda, y que no se atraviesa ningún mueble.
