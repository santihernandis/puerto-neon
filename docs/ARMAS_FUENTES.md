# Fuentes y selección de armas PBR realistas (Entrega 1 — v2)

> **Estado:** 4 primeras candidatas PBR realistas listas para visto bueno de la persona dueña (**NO se ha tocado `src/`**).
> **Rama:** `agy/armeria` (salida de `origin/reestructura` @ `1868a68`).
> **Buscador:** [`herramientas/armas/buscar.py`](../herramientas/armas/buscar.py) (adaptado de `herramientas/coches/buscar.py`).
> **Descartados anteriores:** Quaternius y Kenney descartados por completo tras revisión de la persona dueña (no eran suficientemente realistas).
> **Peso total de las 4 fichas de fotos:** **`272,0 KB`** (`01_pistola.jpg`, `02_escopeta.jpg`, `03_fusil.jpg`, `04_precision.jpg`).

---

## Las 4 propuestas (pistola, escopeta, fusil y precisión)

Las **4 armas** tienen:
- **Texturas PBR completas reales (`1024×1024`)**: color base (`baseColor`), normal (`normalMap`), metal/rugosidad (`metallicRoughness`) y oclusión ambiental (`AO`).
- **Entre `9.300` y `25.103` triángulos** en el modelo original (dentro del rango `5.000–40.000` pedido).
- **Piezas móviles separadas** verificadas abriendo cada `.glb`.
- **Licencia CC-BY** leída directamente en el catálogo de Objaverse (metadatos de Sketchfab) con **autor y enlace al original**.
- **Sin nombres de marcas reales ni rips de juegos/películas.**

| N.º | Foto | Nombre inventado | Categoría | Autor | Enlace al original (Objaverse / Sketchfab) | Licencia | Triángulos | GLB original | Texturas PBR | Piezas móviles separadas |
| --- | --- | --- | --- | --- | --- | --- | ---: | ---: | --- | --- |
| **#01** | [`01_pistola.jpg`](armas/01_pistola.jpg) | **Yunque .50** | Pistola pesada | **bumstrum** | [`animated pistol` · `30d1b612`](https://sketchfab.com/3d-models/30d1b612b2334a8294b02692b8c10cf1) | **CC-BY** | 13.589 | 7,48 MB | `1024×1024` (`bc`, `mr`, `n`, `ao`) | **Sí:** `slide`, `mag`, `hammer`, `trigger` *(+ `arms` FPS a quitar al importar)* |
| **#02** | [`02_escopeta.jpg`](armas/02_escopeta.jpg) | **Roble 12** | Escopeta corredera | **JonathanSteylaerts** | [`Shotgun` · `bec49e6f`](https://sketchfab.com/3d-models/bec49e6f99e347cbb60e6390b2c4202c) | **CC-BY** | 9.300 | 3,59 MB | `1024×1024` (`bc`, `mr`, `n`, `ao`) | **Sí:** `BarrelPump_Lp`, `Trigger_Lp`, `EjectorTop_Lp`, `EjectorBottom_Lp`, `Barrel_Lp`, `StockWood_Lp`, `Body_Lp` *(sin brazos)* |
| **#03** | [`03_fusil.jpg`](armas/03_fusil.jpg) | **Cierzo Carbine** | Fusil / carabina | **bumstrum** | [`fps animated carbine` · `62977bb4`](https://sketchfab.com/3d-models/62977bb4c53047a185b9f3a0cdf56b87) | **CC-BY** | 25.103 | 7,58 MB | `1024×1024` (`bc`, `mr`, `n`, `ao`) + lente `512×512` | **Sí:** `bolt`, `boltcatch`, `release`, `clip`, `trigger`, `handle`, `handle2`, `scope`, `lens`, `lid` *(+ `arms` FPS a quitar al importar)* |
| **#04** | [`04_precision.jpg`](armas/04_precision.jpg) | **Halcón Cerrojo** | Precisión (cerrojo) | **bumstrum** | [`Sniper` · `cdefd833`](https://sketchfab.com/3d-models/cdefd833b4b5407ba32c53c9e7f50cae) | **CC-BY** | 13.087 | 4,43 MB | `1024×1024` (`bc`, `mr`, `n`, `ao`) | **Sí:** `bolt`, `boltback`, `release`, `trigger`, `mag`, `bullet`, `scope` *(sin brazos)* |

### Fichas de fotos (vista lateral + primer plano con texturas originales y luz de estudio)

![#01 Pistola · Yunque .50](armas/01_pistola.jpg)
![#02 Escopeta · Roble 12](armas/02_escopeta.jpg)
![#03 Fusil · Cierzo Carbine](armas/03_fusil.jpg)
![#04 Precisión · Halcón Cerrojo](armas/04_precision.jpg)

---

## Notas honestas / lo flojo y qué habrá que hacer al importar

1. **Brazos FPS incluidos en `#01` y `#03`:** `pistol_bumstrum` (`30d1b612`) y `rifle_bumstrum` (`62977bb4`) traen un rig de manos/brazos FPS (`arms`) dentro del GLB original (en las fotos se han ocultado para enseñar solo el arma). Al importarlos en la Entrega 2 habrá que **eliminar el skin/malla `arms`**, lo que también reducirá bastante su peso.
2. **Peso y aligerado:** los GLB originales van de `3,59 MB` a `7,58 MB` (por texturas PNG/JPG 1024 sin comprimir a WebP y los brazos FPS en `#01`/`#03`). Habrá que comprimir texturas a WebP y aligerar geometría para entrar cómodos en el presupuesto del juego (igual que se hizo con los coches).
3. **Referencia visual en `#01`, `#03` y `#04`:** aunque en título, descripción y etiquetas no se usan marcas comerciales ni rips (salvo la etiqueta `ar15` en `#03`), visualmente recuerdan a siluetas clásicas modernas. No llevan logotipos grandes de marcas reales; en `#02` el cajón de mecanismos tiene un grabado muy pequeño casi ilegible en la textura original.
4. **Licencia:** en `object-paths.json.gz` / metadatos de Objaverse los 4 figuran como **`by` (CC-BY)** — exigirá acreditar a **`bumstrum`** y **`JonathanSteylaerts`** con sus enlaces en `docs/CREDITOS.md`.

---

## Otros candidatos evaluados y descartados en esta pasada

| Modelo | Autor | Motivo |
| --- | --- | --- |
| [`9mm Pistol` · `30222f9a`](https://sketchfab.com/3d-models/30222f9a59104426ba526a6b20cd7532) | Urpo | Descartado frente a `#01`: menor nivel de desgaste/detalle y su corredera se renderizó semitransparente con los materiales brutos del GLB. |
| [`Shotgun` · `2f5b48d9`](https://sketchfab.com/3d-models/2f5b48d9904145a39c1c2fcc6e5579b7) | bumstrum | Descartado frente a `#02`: aunque también tiene buena calidad (`16.260` tris), su descripción menciona inspiración directa en *Half-Life: Opposing Force*. `#02` es más realista y tiene madera PBR muy fina. |
| [`4K Weapons Mega Pack - Rifle 1` · `9f421e63`](https://sketchfab.com/3d-models/9f421e63c2e241cdb5ec85fd10837853) | heartstategames | **Alternativa válida** (`36.382` tris, sin brazos, acabado arena/táctico, 4× PBR `1024×1024`). Se deja de reserva si la persona dueña prefiere acabado claro frente al `#03` oscuro. |
| [`sniper animated` · `eae1ba5b`](https://sketchfab.com/3d-models/eae1ba5b43ae4bc89b0647fb5d8a2d27) | bumstrum | Descartado frente a `#04`: es el mismo fusil que `#04` pero con brazos FPS y `20.747` tris (`8,27 MB`). `#04` está limpio, sin brazos y pesa la mitad (`4,43 MB`). |
| [`Assault Rifle PBR` · `8c6ed34a`](https://sketchfab.com/3d-models/8c6ed34adaf740318f6ab1b08ac4e7d4) | Mamba_Negra | Descartado: su descripción dice *«Model of Odin Fernandez»* (el que sube el modelo solo hizo las texturas, autor original no enlazado). |
| **Quaternius / Kenney** (Entrega 1 v1) | Quaternius / Kenney | Descartados por decisión de la persona dueña (colores planos, no suficientemente realistas). |

---

## Siguiente paso

Esperar el **visto bueno de la persona dueña** sobre estas 4 armas (`#01`, `#02`, `#03`, `#04`) antes de buscar el resto del catálogo o tocar `src/`.
