# La Miga Eterna (1931) — Entrega 1 v3

Interior de panadería de barrio en **La Latina** (**Carrera de San Francisco, `SFR LAT`, `f: 0.45`, `side: 1`**, `OX_PA = 6100`), en rama `agy/panaderia` rebasada sobre `2077edc`. **No se ha tocado `src/` compartido ni `interiores.js`.**

## Plano y capas de historia
- **Dimensiones:** `5,40 × 5,80 × 3,25 m` (planta única de tienda; Entrega 2 añadirá obrador, horno de leña, trastienda y sótano).
- **Capas:**
  - *1931:* azulejo esmaltado biselado **15 × 15 cm** (junta clara de 2–3 mm, coordenadas reales en metros y cenefa pintada azul cobalto/ocre), yeso encalado crema claro, suelo octagonal de terracota, rótulo «LA MIGA ETERNA · 1931» despejado, madera machihembrada verde botella legible, mostrador de mármol blanco continuo veteado con canto redondeado, vitrina de cristal curvo y latón con bandejas metálicas y papel de horno mate, tarro «Remedios · Masa madre 1931», caja registradora antigua de museo, balanza de platos, estantería con pletinas/tornillos y vigas ancladas de muro a muro.
  - *Años 60–80:* instalación eléctrica vista en tubo galvanizado con cajas de registro y abrazaderas cada 0,90 m, dispensador rojo de turno «SU TURNO 42».
  - *Hoy:* datáfono NFC moderno apoyado sobre el mármol viejo.

## Métricas medidas (render real ES6 con `librerias/three.min.js`)
- **Piezas de pan visibles (`InstancedMesh` con LOD):** **`130`** (`11` llamadas de dibujo de pan — LOD ligero 228–255 tris en baldas, cestas y escaparate; escaneos completos solo en la vitrina curva).
- **Fusión de geometría estática (`lote.js`):** **`223` mallas fusionadas → `30` llamadas estáticas**.
- **Triángulos totales dibujados (límite `< 90.000`):** **`69.897`** (`58` mallas finales).
- **Llamadas de dibujo por foto (máximo permitido: `60`):**
  - `01_tienda_general.jpg` (`98,5 KB`): **`57`**
  - `02_vitrina_pan.jpg` (`76,8 KB`): **`46`**
  - `03_mostrador.jpg` (`78,3 KB`): **`50`**
  - `04_esquina_fea.jpg` (`99,7 KB`): **`37`**
  - `05_techo_feo.jpg` (`65,2 KB`): **`42`**
  - `06_escaparate_pizarra.jpg` (`81,0 KB`): **`32`**
  - `07_tres_panes.jpg` (`68,8 KB`): **`34`**
  - **Total 7 fotos:** **`568,3 KB`**

## Créditos verificados (CC0 / CC-BY 4.0)

### Texturas PBR fotográficas (Poly Haven — CC0, 512×512 JPG)
| Uso | Asset | Autor(es) | Licencia |
|---|---|---|---|
| Mármol mostrador | [`marble_01`](https://polyhaven.com/a/marble_01) | Rob Tuytel | CC0 |
| Madera pino / verde | [`stained_pine`](https://polyhaven.com/a/stained_pine) | Dario Barresi, Jenelle van Heerden | CC0 |
| Yeso envejecido | [`white_plaster_02`](https://polyhaven.com/a/white_plaster_02) | Rob Tuytel | CC0 |
| Suelo terracota | [`patterned_terracotta_tiling`](https://polyhaven.com/a/patterned_terracotta_tiling) | Amal Kumar | CC0 |
| Paño / lino | [`hessian_380`](https://polyhaven.com/a/hessian_380) | colormass, Rico Cilliers | CC0 |
| Latón (normal/rough) | [`metal_plate_02`](https://polyhaven.com/a/metal_plate_02) | Rob Tuytel | CC0 |
| Harina | [`macro_flour`](https://polyhaven.com/a/macro_flour) | Poly Haven | CC0 |

*Azulejo 15×15 cm biselado y cenefa pintada de 1931:* dibujados en lienzo propio (`src/juego/panaderia/mat.js`) con normal map de bisel y roughness map de esmalte/junta.

### Modelos 3D de pan y bollería (338–1.390 tris, texturas 512×512 JPG)
| Archivo | Tipo | Fuente / Autor | Licencia | Tris |
|---|---|---|---|---|
| `croissant_ph.glb` | Croissant | Poly Haven — Dario Barresi, Greg Zaal | CC0 1.0 | 1.094 |
| `panecillos_ph.glb` | Panecillos (set) | Poly Haven — Alexander Shulha | CC0 1.0 | 1.390 |
| `baguette_okajima.glb` | Barra / baguette | Objaverse/Sketchfab — okajima | CC BY 4.0 | 1.194 |
| `hogaza_therendercode.glb` | Hogaza rústica | Objaverse/Sketchfab — therendercode | CC BY 4.0 | 1.148 |
| `pan_molde_igrodev.glb` | Pan de molde | Objaverse/Sketchfab — Igrodev | CC BY 4.0 | 958 |
| `bollo_okajima.glb` | Bollo (no usado en vitrina alta) | Objaverse/Sketchfab — okajima | CC BY 4.0 | 1.162 |
| `mollete_scanimat.glb` | Rollo/mollete espiral | Objaverse/Sketchfab — scanimat | CC BY 4.0 | 1.256 |
| `cereal_leoskateman.glb` | Pan de cereales | Objaverse/Sketchfab — leoskateman | CC BY 4.0 | 338 |
| `bread_bogdanzloy.glb` | Pan artesano | Objaverse/Sketchfab — bogdanzloy20280 | CC BY 4.0 | 1.164 |

### Modelos 3D de objetos y uso diario
| Archivo | Función | Fuente / Autor | Licencia | Tris |
|---|---|---|---|---|
| `caja_registradora.glb` | Caja registradora antigua | Objaverse / Virtual Museums of Małopolska (`KW/3434`) | CC0 1.0 | 3.969 |
| `balanza_metal_bajo_poli.glb` | Balanza de dos platos | Objaverse — FlukierJupiter | CC BY 4.0 | 2.068 |
| `cesta_mimbre.glb` | Cesta de mimbre | Objaverse — koss2712 | CC BY 4.0 | 949 |
| `tabla_cortar.glb` | Tabla de cortar | Poly Haven — Kuutti Siitonen | CC0 1.0 | 562 |
| `cuchillo_pan.glb` | Cuchillo | Objaverse — hectopod | CC BY 4.0 | 625 |
