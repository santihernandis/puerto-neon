# Fallos del mapa — Revisión por zonas

Solo lista de fallos confirmados **con números y con ojos**. No se ha modificado nada en `src/`.

| # | Zona | Coordenadas (x, y, z) | Tipo | Gravedad | Qué pasa | Archivo probable | Foto |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 001 | Sol y calle Mayor (Plaza Mayor) | `(-264.5, 3.7, 58.0)` y todo el perímetro porticado | Flotante / visibilidad | **Media** | En la vista de cerca (frente y lado) se ven dos problemas juntos: **(a)** las pantallas blancas de farola flotan delante de la enjuta de los arcos sin soporte visible (los farolillos amarillos de `mayor.js:47` sí cuelgan centrados bajo los arcos); **(b)** la barra negra horizontal del balcón corrido del 1.º y las losas de los balcones del 2.º aparecen **sin barrotes verticales** cuando `MAYOR.menudo` oculta los `me.hueso` (alcance 62 m). | `src/mundo/mayor.js` (líneas 44–47 y 96–101) | [`001.jpg`](fallos/001.jpg), [`001b.jpg`](fallos/001b.jpg), [`001c.jpg`](fallos/001c.jpg) |
| 002 | Sol y calle Mayor (Mercado de San Miguel) | `(-368.5, 1.5, 26.8)` | Flotante | **Media** | En el hueco de la puerta norte del mercado no se dibuja el zócalo ni la repisa, pero sí los 3 parteluces verdes (`o.box` con centro en `y=3.6` y altura `4.2`), por lo que sus extremos inferiores quedan **cortados en el aire a 1,5 m del suelo**. | `src/mundo/mayor.js` (línea 83) | [`002.jpg`](fallos/002.jpg) |
| 003a | Sol y calle Mayor / La Latina | `(-174.8, 0.4, 90.0)` y `(-265.0, 0.4, 327.5)` | Geometría / modelo | **Arreglado** | Coches aparcados (`InstancedMesh`) sin ruedas desde cualquier distancia (`4 m – 45 m`). Arreglado en `reestructura` (`b0f819a`). | `src/vehiculos/aparcados.js` | [`003.jpg`](fallos/003.jpg), [`005.jpg`](fallos/005.jpg) |
| 003b | Sol y calle Mayor | `(-174.8, 0.5, 90.0)` | Choque | **Arreglado** | Coche aparcado atravesable (diagnóstico `cambia_ap` línea 71 `< 3,4 m` + círculo de choque de 2 m). Arreglado en `reestructura`. | `src/vehiculos/aparcados.js` | [`003.jpg`](fallos/003.jpg) |
| 004 | Sol y calle Mayor (entorno sur de Sol / Carretas) | `(-174, 4.0, 96)` | Solapamiento / resto visual | **Baja** | El rótulo luminoso «Bar El Calamar» se monta justo sobre el toldo y sobre la banda de los rótulos inferiores («BAR EL CODO» / «TABERNA») y recorta parte de las ventanas del primer piso. No se repite en los locales estándar. | `src/mundo/fachadas.js` / `src/contenido/locales.js` | [`004.jpg`](fallos/004.jpg) |
| 006 | La Latina (El Rastro) | `(-259.0, 2.2, 183.5)` | Solapamiento / choque visual | **Media** | El toldo rojo del puesto de mercadillo de la calle atraviesa/se solapa con el toldo rojo de la fachada del local (`VADO PERMANENTE`). | `src/mundo/latina.js` | [`006.jpg`](fallos/006.jpg) |
| 007 | Gran Vía (Callao / Capitol) | `(-283.0, 4.5, -149.5)` | Solapamiento / edificio tapado | **Media** | Desde Callao mirando al edificio Capitol, dos bloques genéricos lo flanquean demasiado cerca y la marquesina roja curva sobresale en el estrecho hueco entre ambos. *(El generador de la proa en `src/mundo/sol.js:89` es la pieza curva roja).* | `src/mundo/madrid.js` / `src/mundo/sol.js:89` | [`007.jpg`](fallos/007.jpg) |
| 008 | Global (Malasaña, Gran Vía, Alcalá) | `(-132.0, 3.5, -260.0)` y ~50 % de edificios | Solapamiento | **Baja** | **Un solo arreglo en el generador (`src/mundo/madrid.js:256`):** `if (y0 && !opt.place && q() < .5)` coloca un toldo inclinado (`4 m`, `y=3.4`) en `x` aleatoria sin respetar la banda de rótulos de los locales, cortando visualmente decenas de rótulos («FRUTERÍA», «LIBRERÍA», etc.) por toda la ciudad. | `src/mundo/madrid.js:256` | [`008.jpg`](fallos/008.jpg) |
| 010 | Retiro (Puerta de Alcalá) | `(263.0, 0.1, -172.0)` | Geometría / solapamiento | **Baja** | La base rectangular de piedra bajo los pilares de la Puerta de Alcalá sobresale en las esquinas sobre el borde circular de césped e invade ligeramente la calzada de la glorieta. | `src/mundo/glorietas.js` / `src/mundo/monumentos.js` | [`010.jpg`](fallos/010.jpg) |
| 011 | Cibeles (Palacio de Cibeles) | `(192.5, 2.0, -125.0)` | Solapamiento / edificio invadiendo monumento | **Media** | Un edificio genérico vecino se mete demasiado cerca de la fachada/escalinata del Palacio de Cibeles: su local (`...RERÍA`) y el forjado superior tapan parte del pórtico desde la acera de enfrente. | `src/mundo/madrid.js` / `src/mundo/glorietas.js` | [`011.jpg`](fallos/011.jpg) |

*(Nota: **`009`** ha sido retirado tras confirmar Claude Code que `(344, 150)` caía dentro del sólido de la fuente de la bailarina `DANZA` en `src/mundo/jardin.js:9`.)*

---

## Tabla de escaleras, gradas y bocas de `METRO` (caminata automática `input` + `update(1/30)`)
Todas las pruebas arrancan a `P.y = 0` relativo al suelo y comprueban `collide(P, 0.55, 0)` en la salida.

### Bocas de `METRO` (13/13)
| Boca | Coords (x, z) | Sale libre | Entra (m) | Sale (m) | Altura (`minY..maxY`) | Resultado |
| --- | --- | --- | --- | --- | --- | --- |
| Sol | `(-139.0, -49.0)` | Sí | 9,6 | 9,8 | `0..0` | OK |
| Gran Vía | `(-81.8, -185.2)` | Sí | 10,7 | 9,4 | `0..0` | OK |
| Plaza de España | `(-457.2, -281.7)` | Sí | 10,7 | 9,4 | `0..0` | OK |
| Ópera | `(-401.0, -86.0)` | Sí | 2,5 *(fondo)* | 10,2 | `0..0` | OK (choca al fondo del hueco y sale bien) |
| La Latina | `(-355.7, 185.2)` | Sí | 11,1 | 9,3 | `0..0` | OK |
| Lavapiés | `(-93.7, 180.9)` | Sí | 7,3 | 10,1 | `0..0` | OK |
| Atocha | `(114.0, 303.6)` | Sí | 5,1 | 9,8 | `0..0` | OK |
| Retiro | `(312.9, -165.5)` | Sí | 10,9 | 9,2 | `0..0` | OK |
| Colón | `(185.8, -340.5)` | Sí | 5,1 | 9,8 | `0..0` | OK |
| Tribunal | `(-152.3, -349.9)` | Sí | 11,9 | 9,3 | `0..0` | OK |
| Ventas | `(366.5, -340.5)` | Sí | 5,1 | 9,7 | `0..0` | OK |
| Banco | `(28.4, -128.0)` | Sí | 11,1 | 9,1 | `0..0` | OK |
| Aeropuerto | `(-1222.0, -151.0)` | No (`collide` true) | 11,6 | 9,3 | `0..0` | OK (revisar en afueras) |

### Escalinatas y gradas exteriores
| Sitio | Coords salida (x, z) | Sale libre | Sube (m) | Baja (m) | `yArriba` | Resultado |
| --- | --- | --- | --- | --- | --- | --- |
| Retiro — escalinata estanque (O) | `(364, -22)` | Sí | 6,9 | 6,4 | `0` | OK |
| Retiro — escalinata estanque (E) | `(376, -22)` | No (`collide` true) | 3,8 | 1,6 | `0` | Revisar salida |
| San Francisco el Grande | `(-512, 237.5)` | Sí | 7,5 | 9,8 | `0` | OK |
| Banco de España (escalones frente) | `(120.5, -112)` | Sí | 10,8 | 9,3 | `0` | OK |
| Palacio de Cibeles (escalones frente) | `(248, -110)` | No (`collide` true) | 11,0 | 9,2 | `0` | Revisar salida |
| Sol — Casa de Correos | `(-202, -14)` | Sí | 4,2 | 9,2 | `0` | OK |

---

## Notas de cobertura — Cibeles y Banco de España
- **Vistas limpias a `1,6 m`:** fuente de Cibeles (norte y oeste), Palacio de Cibeles, Banco de España (frente y esquina), Alcalá desde Metrópolis (`GAL`) y desde Puerta de Alcalá (`ALC`).
- **Caminata recta:** 4 salidas libres OK (`CIB_alcala_O_E` `16,4 m`, `CIB_paseo_prado` `12,0 m`, `CIB_recoletos_N` `16,2 m`, `CIB_CAN_a_GAL` `16,4 m`). `CIB_banco_acera` salía tocando un sólido (`chocaSalida: true`).
- **Siguiente zona:** Prado y Atocha, luego Palacio y catedral, azoteas y afueras.
