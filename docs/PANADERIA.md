# La Miga Eterna — Panadería de 1931 (La Latina)

## Historia
Abierta en **1931** en la **Carrera de San Francisco** (La Latina), heredada tres veces dentro de la misma familia y **nunca reformada del todo**.
En sus paredes y muebles se leen las décadas:
- **1931:** azulejo blanco biselado con junta oscura, mostrador de mármol veteado (ya con el canto comido por el uso), carpintería verde botella, caja antigua de latón y yeso pintado a mano.
- **Años 60–80:** piezas de azulejo repuestas en tonos crema/gris que no coinciden, tubo de instalación eléctrica visto por el techo y vigas oscurecidas por el humo.
- **Hoy:** un **datáfono negro moderno** encima del mármol viejo, dispensador rojo de papelitos de turno y precios actualizados a tiza sobre la pizarra.

## Local elegido en el mapa
- **Calle:** **Carrera de San Francisco** (`SFR LAT`, `f: 0.45`, `side: 1` en `src/mundo/madrid.js`).
- **Coordenadas de referencia:** tramo `SFR [-205, 130]` → `LAT [-112, 132]`. Tramo limpio sin quiosco, metro ni otro comercio.
- **Origen del interior:** `OX_PA = 6100, OZ_PA = 0` (libre respecto a `OX_CA = 5500` de la carbonería).

## Plano acotado — Entrega 1 (Tienda)
```
              NORTE (z = -2.90) · Pared de azulejo + rótulo 1931
   +---------------------------------------------------------------+
   | [Puerta    ]     [Tarro «Remedios 1931»]    [Estante cestas]  |
   | [obrador   ]                                                  |
   |  (z=-2.9)                                                     |
   |                                                               |
O  |   x=-2.7                                               x=+2.7 | E
E  |  +------+      +-------------------------------+------+       | S
S  |  |Estan-|      |      VITRINA CURVA (pan)      | Caja |       | T
T  |  |tería |      |  x: -0.85..1.35, z: -0.35     | Turno| Datá- | E
E  |  |barras|      |   (mostrador mármol h=1.02)   |      | fono  |
   |  +------+      +-------------------------------+------+       |
   |  [Pizarra]                                                    |
   |  precios             Paso libre clientes (> 1,35 m)           |
   |                                                               |
   |  [Escaparate izq.]   [Puerta 1931 + campanilla]  [Escap. der.]|
   +---------------------------------------------------------------+
              SUR (z = +2.90) · Calle / luz fría natural
```
- **Ancho fachada (`X`):** `5,40 m` (`-2.70` a `+2.70`).
- **Fondo tienda (`Z`):** `5,80 m` (`-2.90` a `+2.90`).
- **Altura techo (`Y`):** `3,25 m`.
- **Mostrador de mármol:** `3,50 m × 0,88 m × 1,02 m` (altura ergonómica).
- **Vitrina curva:** `2,20 m × 0,72 m` sobre el mostrador (2 baldas interiores + base).
- **Puerta de entrada:** `1,20 m × 2,18 m`.
- **Puerta hacia el obrador (Entrega 2):** `1,00 m × 2,10 m`.
- **Paso libre mínimo:** `1,35 m` delante del mostrador; `1,15 m` detrás.

## Piezas de pan modeladas (12 distintas)
1. **Hogaza de pueblo** — cúpula redondeada con greña en cruz profunda, corteza dorada y harina.
2. **Hogaza de centeno** — ovalada más oscura, corte longitudinal y espolvoreado de centeno.
3. **Barra rústica** — alargada con puntas afinadas y 5 greñas diagonales.
4. **Chapata enharinada** — losa plana irregular de masa hidratada con capa mate de harina.
5. **Baguette fina** — fina y crujiente con 6 cortes oblicuos marcados.
6. **Trenza brioche** — 3 cabos entrelazados con brillo tostado.
7. **Croissant hojaldrado** — medialuna curva con 7 pliegues escalonados.
8. **Ensaimada en espiral** — caracola de masa con azúcar glas.
9. **Magdalena de molde** — cápsula de papel rizado en torno + cúpula dorada.
10. **Mollete de barrio** — panecillo ovalado blando y muy enharinado.
11. **Rosquilla / Roscón** — toro tostado con azúcar escarchado.
12. **Barra n.º 13** *(sorpresa)* — barra ligeramente más pálida con pequeño cordel y etiqueta `13`.

## Entregas
- **Entrega 1 (actual):** local elegido, plano acotado, **tienda completa con materiales y luz definitivos** y **vitrina con las 12 piezas de pan**, más fotos de esquina y techo.
- **Entrega 2 (en espera de visto bueno):** obrador, horno de leña con bóveda, amasadora, trastienda y sótano del horno viejo.
- **Entrega 3:** usos, personas (`src/personajes/`), sonido, sorpresas y prueba en `herramientas/pruebas/casos/`.
