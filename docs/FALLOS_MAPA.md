# Fallos del mapa — Revisión completa por zonas

Solo lista de fallos confirmados **con números y con ojos**. No se ha modificado nada en `src/`.

| # | Zona | Coordenadas (x, y, z) | Tipo | Gravedad | Qué pasa | Archivo probable | Foto |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 001 | Sol y calle Mayor (Plaza Mayor) | `(-264.5, 3.7, 58.0)` y todo el perímetro porticado | Flotante / visibilidad | **Media** | En la vista de cerca (frente y lado) se ven dos problemas juntos: **(a)** las pantallas blancas de farola flotan delante de la enjuta de los arcos sin soporte visible (los farolillos amarillos de `mayor.js:47` sí cuelgan centrados bajo los arcos); **(b)** la barra negra horizontal del balcón corrido del 1.º y las losas de los balcones del 2.º aparecen **sin barrotes verticales** cuando `MAYOR.menudo` oculta los `me.hueso` (alcance 62 m). | `src/mundo/mayor.js` (líneas 44–47 y 96–101) | [`001.jpg`](fallos/001.jpg), [`001b.jpg`](fallos/001b.jpg), [`001c.jpg`](fallos/001c.jpg) |
| 002 | Sol y calle Mayor (Mercado de San Miguel) | `(-368.5, 1.5, 26.8)` | Flotante | **Media** | En el hueco de la puerta norte del mercado no se dibuja el zócalo ni la repisa, pero sí los 3 parteluces verdes (`o.box` con centro en `y=3.6` y altura `4.2`), por lo que sus extremos inferiores quedan **cortados en el aire a 1,5 m del suelo**. | `src/mundo/mayor.js` (línea 83) | [`002.jpg`](fallos/002.jpg) |
| 003a | Sol y calle Mayor / La Latina | `(-174.8, 0.4, 90.0)` y `(-265.0, 0.4, 327.5)` | Geometría / modelo | **Arreglado** | Coches aparcados (`InstancedMesh`) sin ruedas desde cualquier distancia (`4 m – 45 m`). Arreglado en `reestructura` (`b0f819a`). | `src/vehiculos/aparcados.js` | [`003.jpg`](fallos/003.jpg), [`005.jpg`](fallos/005.jpg) |
| 003b | Sol y calle Mayor | `(-174.8, 0.5, 90.0)` | Choque | **Arreglado** | Coche aparcado atravesable (diagnóstico `cambia_ap` línea 71 `< 3,4 m` + círculo de choque de 2 m). Arreglado en `reestructura`. | `src/vehiculos/aparcados.js` | [`003.jpg`](fallos/003.jpg) |
| 004 | Sol y calle Mayor (entorno sur de Sol / Carretas) | `(-174, 4.0, 96)` | Solapamiento / resto visual | **Baja** | El rótulo luminoso «Bar El Calamar» se monta justo sobre el toldo y sobre la banda de los rótulos inferiores («BAR EL CODO» / «TABERNA») y recorta parte de las ventanas del primer piso. No se repite en los locales estándar. | `src/mundo/fachadas.js` / `src/contenido/locales.js` | [`004.jpg`](fallos/004.jpg) |
| 006 | La Latina (El Rastro) | `(-259.0, 2.2, 183.5)` | Solapamiento / choque visual | **Media** | El toldo rojo del puesto de mercadillo de la calle atraviesa/se solapa con el toldo rojo de la fachada del local (`VADO PERMANENTE`). | `src/mundo/latina.js` | [`006.jpg`](fallos/006.jpg) |
| 007 | Gran Vía (Callao / Capitol) | `(-283.0, 4.5, -149.5)` | Solapamiento / edificio tapado | **Media** | Dos bloques genéricos flanquean el edificio Capitol demasiado cerca y la marquesina roja curva de la proa (`src/mundo/sol.js:89`) sobresale en el hueco estrecho entre ambos. | `src/mundo/madrid.js` / `src/mundo/sol.js:89` | [`007.jpg`](fallos/007.jpg) |
| 008 | Global (Malasaña, Gran Vía, Alcalá) | `(-132.0, 3.5, -260.0)` y ~50 % de edificios | Solapamiento | **Baja** | **Un solo arreglo en el generador (`src/mundo/madrid.js:256`):** `if (y0 && !opt.place && q() < .5)` coloca un toldo inclinado (`4 m`, `y=3.4`) en `x` aleatoria sin respetar la banda de rótulos de los locales, cortando visualmente decenas de rótulos por toda la ciudad. | `src/mundo/madrid.js:256` | [`008.jpg`](fallos/008.jpg) |
| 010 | Retiro (Puerta de Alcalá) | `(263.0, 0.1, -172.0)` | Geometría / solapamiento | **Baja** | La base rectangular de piedra bajo los pilares de la Puerta de Alcalá sobresale en las esquinas sobre el borde circular de césped e invade ligeramente la calzada de la glorieta. | `src/mundo/glorietas.js` / `src/mundo/monumentos.js` | [`010.jpg`](fallos/010.jpg) |
| 011 | Cibeles (Palacio de Cibeles) | `(188.8, 2.0, -126.1)` | Solapamiento / monumento tapado | **Alta** | Un edificio genérico vecino (**centro `(188.8, -126.1)`, `17,9 × 20,9 × 31,0 m`**, `x: 179.8..197.7, z: -136.5..-115.6`) queda a solo `0,6 m` de la fachada norte del Palacio de Cibeles (`192.5, -92.5`, `54 × 45 × 21 m`, `z0=-115`) y tapa su pórtico y escalinata desde su propia plaza. *(Bloque contiguo: `(206.8, -130.7)`, `28,1 × 25,1 × 31,8 m`).* | `src/mundo/madrid.js` / `src/mundo/glorietas.js` | [`011.jpg`](fallos/011.jpg) |
| 012 | Global — Escalinatas de monumentos (San Francisco, Banco de España, Prado, Retiro estanque, Almudena) | Ver tabla abajo | Pies hundidos / falta soporte | **Alta** | En las escalinatas exteriores medidas con rayo hacia abajo vs `P.y` andando, el jugador **atraviesa los peldaños y camina a `P.y = 0,00 m`** mientras la malla dibujada sube entre **`+0,36 m` y `+1,20 m`**. Misma causa probable: faltan losas/rampas en `solids` o `CIMAS` para las gradas. | `src/mundo/monumentos.js`, `src/mundo/retiro.js`, `src/motor/colisiones.js` | [`012a.jpg`](fallos/012a.jpg), [`012b.jpg`](fallos/012b.jpg) |
| 013 | Palacio (Jardines de Sabatini) | `(-556.0, 3.0, -120.0)` | Flotante / visibilidad | **Baja** | Cuatro pantallas blancas de farola visibles flotando sobre los setos sin su poste (mismo patrón de visibilidad a media distancia que en `001`). | `src/mundo/alumbrado.js` / `src/mundo/palacio.js` | [`013.jpg`](fallos/013.jpg) |
| 014 | Afueras (Puente de la Base) | `(535.0, 0.2, 60.5)` | Resto geométrico / calzada | **Media** | Dos peñascos/rocas del acantilado asoman en mitad de la calzada del Puente de la Base camino de Base Fuerte Manzanares. | `src/mundo/costa.js` / `src/mundo/mapa2.js` | [`014.jpg`](fallos/014.jpg) |

*(Nota: **`009`** fue retirado al confirmar que `(344, 150)` caía dentro del sólido de la fuente `DANZA` en `src/mundo/jardin.js:9`.)*

---

## Tabla de escalinatas (altura dibujada por raycast vs `P.y` andando)
| Sitio | Coords salida `(x, z)` | Sale libre | `yDibMax` (m) | `P.y` pies (m) | Diferencia | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| San Francisco el Grande | `(-512, 237.5)` | Sí | `1,20` | `0,00` | **`+1,20 m`** | **FALLO (`012`)** — pies hundidos |
| Banco de España | `(65, -118)` | Sí | `0,96` | `0,00` | **`+0,96 m`** | **FALLO (`012`)** — pies hundidos |
| Museo del Prado (O) | `(162, 128)` | Sí | `0,78` | `0,00` | **`+0,78 m`** | **FALLO (`012`)** — pies hundidos |
| Retiro — estanque (O) | `(364, -22)` | Sí | `0,54` | `0,00` | **`+0,54 m`** | **FALLO (`012`)** — pies hundidos |
| Retiro — estanque (E) | `(382, -22)` | No (`collide` true) | `0,54` *(fin)* | `0,00` | **`+0,54 m`** | **FALLO (`012`)** — salida tocando sólido |
| Catedral de la Almudena (E) | `(-525, 57.5)` | Sí | `0,36` | `0,00` | **`+0,36 m`** | **FALLO (`012`)** — pies hundidos |
| Costa — bajada 1 | `(-230, -547)` | No (`collide` true) | `0,26` | `0,00` *(max `1,11`)* | **`+0,26 m`** | Revisar en costa |
| Costa — bajada 2 | `(517.3, -252.5)` | No (`collide` true) | `1,08` | `0,00` *(fin `-0,03`)* | `-0,03 m` *(fin)* | OK en llegada |
| Sol — Casa de Correos | `(-202, -16)` | Sí | `0,09` | `0,00` | `+0,09 m` | OK (`≤ 0,15 m`) |
| Palacio de Cibeles (gradas) | `(192.5, -122)` | No (`collide` true) | `4,51` *(bloque)* | `0,00` | — | Tapado por **`011`** |

### Bocas de `METRO` (13/13) — `0..0` esperado
Los peldaños están dibujados a ras de suelo a propósito y se entra con el botón, así que `minY..maxY = 0..0` es **lo esperado**:
- Sol, Gran Vía, Plaza de España, Ópera (`2,5 m` hasta fondo y sale `10,2 m`), La Latina, Lavapiés, Atocha, Retiro, Colón, Tribunal, Ventas, Banco y Aeropuerto: todas OK.

---

## Resumen de cobertura — Todas las zonas completadas
- **Sol y calle Mayor:** `001`, `002`, `003a`/`003b` (arreglados), `004`.
- **La Latina:** `006` (puesto del Rastro).
- **Gran Vía y Malasaña:** `007` (Capitol), `008` (toldos en `madrid.js:256`).
- **Cibeles y Banco de España:** `011` (bloque vecino en Palacio de Cibeles, **Alta**).
- **Prado y Atocha:** limpio salvo escalinata del Prado (`012`).
- **Retiro:** `010` (Puerta de Alcalá) y escalinata del estanque (`012`).
- **Lavapiés:** limpio salvo el patrón global `008`.
- **Palacio y catedral:** `013` (farolas en Sabatini) y escalinata de Almudena (`012`). 5/5 caminatas libres OK (`13,5 m – 15,5 m`).
- **Azoteas:** vistas elevadas de Plaza Mayor, Gran Vía y Cibeles/Banco limpias (sin fachadas traseras abiertas ni huecos).
- **Afueras (aeropuerto, base, isla, puentes y muelle):** `014` (rocas en Puente de la Base). 6/6 caminatas libres OK (`12,1 m – 15,5 m`).
