# Fallos del mapa — Revisión por zonas

Solo lista de fallos confirmados **con números y con ojos**. No se ha modificado nada en `src/`.

| # | Zona | Coordenadas (x, y, z) | Tipo | Gravedad | Qué pasa | Archivo probable | Foto |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 001 | Sol y calle Mayor (Plaza Mayor) | `(-264.5, 3.7, 58.0)` y todo el perímetro porticado | Flotante / visibilidad | **Media** | En la vista de cerca (frente y lado) se ven dos problemas juntos: **(a)** las pantallas blancas de farola flotan delante de la enjuta de los arcos sin soporte visible (los farolillos amarillos de `mayor.js:47` sí cuelgan centrados bajo los arcos); **(b)** la barra negra horizontal del balcón corrido del 1.º y las losas de los balcones del 2.º aparecen **sin barrotes verticales** cuando `MAYOR.menudo` oculta los `me.hueso` (alcance 62 m). | `src/mundo/mayor.js` (líneas 44–47 y 96–101) | [`001.jpg`](fallos/001.jpg), [`001b.jpg`](fallos/001b.jpg), [`001c.jpg`](fallos/001c.jpg) |
| 002 | Sol y calle Mayor (Mercado de San Miguel) | `(-368.5, 1.5, 26.8)` | Flotante | **Media** | En el hueco de la puerta norte del mercado no se dibuja el zócalo ni la repisa, pero sí los 3 parteluces verdes (`o.box` con centro en `y=3.6` y altura `4.2`), por lo que sus extremos inferiores quedan **cortados en el aire a 1,5 m del suelo**. | `src/mundo/mayor.js` (línea 83) | [`002.jpg`](fallos/002.jpg) |
| 003a | Sol y calle Mayor / La Latina (global) | `(-174.8, 0.4, 90.0)` (Sol) y `(-265.0, 0.4, 327.5)` (El Rastro) | Geometría / modelo | **Media** | Los coches aparcados (`InstancedMesh`, 14 variantes con `MeshLambertMaterial`) se ven **sin ruedas** (pasos de rueda vacíos o con triángulos invertidos) desde **cualquier distancia** (`4 m`, `12 m`, `25 m` y `45 m`). Comprobado en sedán rojo, sedán gris y compacto blanco. | `src/mundo/calzada.js` / `src/vehiculos/` | [`003.jpg`](fallos/003.jpg), [`005.jpg`](fallos/005.jpg) |
| 003b | Sol y calle Mayor (entorno sur de Sol / Carretas) | `(-174.8, 0.5, 90.0)` | Choque | **Media** | Los coches aparcados (`InstancedMesh`) **no tienen sólido** en `solids` (`colHit: false` y rayo horizontal a `0,5 m` sin colisión): se atraviesan a pie y en coche. | `src/mundo/calzada.js` / `src/vehiculos/` | [`003.jpg`](fallos/003.jpg) |
| 004 | Sol y calle Mayor (entorno sur de Sol / Carretas) | `(-174, 4.0, 96)` | Solapamiento / resto visual | **Baja** | El rótulo luminoso «Bar El Calamar» se monta justo sobre el toldo y sobre la banda de los rótulos inferiores («BAR EL CODO» / «TABERNA») y recorta parte de las ventanas del primer piso. Revisados Sol y La Latina: **no** se repite en los locales estándar (`BAR EL CODO`, `CHURRERÍA`, `ULTRAMARINOS`, `PELUQUERÍA`). | `src/mundo/fachadas.js` / `src/contenido/locales.js` | [`004.jpg`](fallos/004.jpg) |
| 006 | La Latina (El Rastro) | `(-259.0, 2.2, 183.5)` | Solapamiento / choque visual | **Media** | El toldo rojo del puesto de mercadillo de la calle atraviesa/se solapa con el toldo rojo de la fachada del local (`VADO PERMANENTE`). | `src/mundo/latina.js` | [`006.jpg`](fallos/006.jpg) |

## Notas de cobertura y pruebas
### Sol y calle Mayor (actualizado)
- **Seguimiento de `001`, `003a`/`003b` y `004`:** añadidas fotos de frente (`001b.jpg`) y de lado (`001c.jpg`) con coordenadas exactas; `003` separado en `003a` (geometría sin ruedas a cualquier distancia, repetido en El Rastro con `005.jpg`) y `003b` (sin sólido en `solids`, `colHit: false`); `004` comprobado contra los rótulos estándar del entorno.
- **Caminata automática (`input` + `update(1/30)`):** probada en Sol (frente a Correos, bordillo de calle Mayor y norte de Plaza Mayor). Todos avanzan sin engancharse (`4,3 m – 6,2 m`).

### La Latina
- **Zonas vistas con fotos limpias (sin HUD, a `1,6 m`):** calle de Toledo sur, plaza de La Latina, El Rastro (`CAS` y `RTO`), glorieta de Puerta de Toledo (`PTO`), Carrera de San Francisco (`SFR`), San Francisco el Grande, Tirso de Molina (`TIR`).
- **Caminata automática (`input` + `update(1/30)`):** probada en 6 puntos (`TOL`, `LAT`, `CAS/RTO`, `SFR`, frente a San Francisco el Grande y `PTO`). Todos avanzan sin quedarse atrapados (`4,2 m – 84,2 m`).
- **Limitación conocida del escáner numérico:** en `revisa_mapa.js` ya no se descarta la malla combinada (`Batch`) por tamaño, pero el contador automático de `invisibles` sigue dando falsos positivos altos (`73/80` en Sol, `75/80` en La Latina) porque incluye caras interiores/planas de la malla combinada; por eso solo se apuntan fallos confirmados visualmente en foto.
- **Siguiente zona:** Gran Vía y Malasaña.
