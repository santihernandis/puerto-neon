# Fuentes y selección de armas PBR realistas con recarga animada (Entrega 1 — v3)

> **Estado:** 4 armas PBR realistas **con animación real de recarga verificada fotograma a fotograma** listas para visto bueno de la persona dueña (**NO se ha tocado `src/`**).
> **Rama:** `agy/armeria` (salida de `origin/reestructura` @ `1868a68`).
> **Familia unificada:** las **4 armas** son del **mismo autor (`bumstrum`, CC-BY)** en Objaverse / Sketchfab, con idéntico lenguaje de desgaste PBR `1024×1024`, entre **`13.589` y `20.747` triángulos**, diseño **genérico** (sin etiqueta `ar15` ni marcas ni referencias a otros juegos) y **recarga mecánica real** dentro de `allanims`.
> **Peso total de las 4 fichas de fotos (lateral + primer plano + 6 fotogramas de recarga):** **`364,0 KB`**.

---

## Las 4 propuestas (todas `bumstrum` · CC-BY · PBR `1024×1024` · recarga animada)

| N.º | Foto | Nombre inventado | Categoría | Enlace al original (Objaverse / Sketchfab) | Licencia | Triángulos | GLB original | Texturas PBR | Animación de recarga (`allanims`) | Piezas que se mueven |
| --- | --- | --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| **#01** | [`01_pistola.jpg`](armas/01_pistola.jpg) | **Yunque .50** | Pistola pesada | [`animated pistol` · `30d1b612`](https://sketchfab.com/3d-models/30d1b612b2334a8294b02692b8c10cf1) | **CC-BY** | 13.589 | 7,48 MB | `1024×1024` (`bc`, `mr`, `n`, `ao`) | **`9,00 s` total** · recarga rápida `0,50–1,85 s` · **recarga completa `2,50–4,65 s`** (`mag` `2,60–3,37 s`, `slide`/`hammer`/`bullet` `4,13–4,60 s`) | `mag`, `slide`, `hammer`, `bullet`, `trigger` |
| **#02** | [`02_escopeta.jpg`](armas/02_escopeta.jpg) | **Roble 12** | Escopeta corredera | [`shotgun animated` · `c3d3cf42`](https://sketchfab.com/3d-models/c3d3cf425869463a84d650c15e3af0d2) | **CC-BY** | 16.725 | 8,14 MB | `1024×1024` (`bc`, `mr`, `n`) | **`4,67 s` total** · bombeo `0,47–0,80 s` · **recarga `1,10–3,40 s`** (`slug` `1,17–1,53 s`, `lid` `1,40–1,73 s`, `pump` `2,97–3,37 s`) | `slug`, `lid`, `pump`, `trigger` |
| **#03** | [`03_fusil.jpg`](armas/03_fusil.jpg) | **Cierzo M1** | Fusil genérico (madera) | [`Rifle Animated` · `55e18a28`](https://sketchfab.com/3d-models/55e18a2851ba4a23a207015decdbe260) | **CC-BY** | 14.696 | 8,70 MB | `1024×1024` (`bc`, `mr`, `n`) | **`5,50 s` total** · **recarga `0,85–2,80 s`** (`clip` `0,90–1,80 s`, `bolt` `2,47–2,77 s`) · ciclo cerrojo `4,10–4,40 s` | `clip`, `bolt`, `trigger` |
| **#04** | [`04_precision.jpg`](armas/04_precision.jpg) | **Halcón Cerrojo** | Precisión (cerrojo) | [`sniper animated` · `eae1ba5b`](https://sketchfab.com/3d-models/eae1ba5b43ae4bc89b0647fb5d8a2d27) | **CC-BY** | 20.747 | 8,27 MB | `1024×1024` (`bc`, `mr`, `n`, `ao`) | **`6,50 s` total** · **cerrojo `0,70–1,50 s`** (`bolt` rota, `boltback` y `bullet` retroceden `0,80–1,30 s`) · **recarga `2,40–3,30 s`** (`mag` `2,47–3,23 s`) | `bolt`, `boltback`, `bullet`, `mag`, `trigger` |

---

## Fichas visuales (vista lateral + primer plano + tira de 6 fotogramas reales)

![#01 Pistola · Yunque .50](armas/01_pistola.jpg)
![#02 Escopeta · Roble 12](armas/02_escopeta.jpg)
![#03 Fusil · Cierzo M1](armas/03_fusil.jpg)
![#04 Precisión · Halcón Cerrojo](armas/04_precision.jpg)

---

## Notas honestas / qué habrá que hacer en la Entrega 2

1. **Brazos FPS en los 4 GLB originales:** los 4 modelos (`30d1b612`, `c3d3cf42`, `55e18a28`, `eae1ba5b`) incluyen en el GLB original un rig de brazos/manos FPS (`arms`/`hand`/`sleeve`). En las fotos se han ocultado para enseñar solo el arma. Al importarlos en la Entrega 2 habrá que **eliminar esas mallas y pistas de animación de los dedos/brazos** (conservando solo el arma y sus piezas móviles `mag`/`clip`/`slide`/`pump`/`slug`/`lid`/`bolt`/`boltback`/`bullet`/`hammer`/`trigger`), además de comprimir las texturas a WebP y aligerar geometría.
2. **Recorte de `allanims`:** cada GLB mete todas sus acciones (disparo, recarga, cerrojo, sacar/guardar) en una sola pista `allanims`. En la Entrega 2 se recortarán los rangos exactos de la tabla de arriba (`recarga`, `cerrojo`, `disparo`) en clips separados.
3. **Referencia `ar15` eliminada:** el fusil anterior `62977bb4` (etiqueta `ar15`) se sustituye por **`55e18a28` (`Rifle Animated`)**, de silueta genérica de madera y acero, sin etiqueta `ar15` ni marca. `62977bb4` queda guardado solo como alternativa táctica oscura si la persona dueña la prefiere.
4. **Créditos CC-BY:** habrá que acreditar a **`bumstrum`** con enlace a su perfil y a cada ficha en `docs/CREDITOS.md`.

---

## Otros candidatos evaluados / en reserva

| Modelo | Autor | Estado | Motivo |
| --- | --- | --- | --- |
| [`fps animated carbine` · `62977bb4`](https://sketchfab.com/3d-models/62977bb4c53047a185b9f3a0cdf56b87) | bumstrum | Reserva (táctico negro) | Buena recarga (`clip` `0,77–1,47 s` y `2,77–3,47 s`, `handle`/`bolt` `3,80–4,07 s`), pero lleva la etiqueta `ar15`. Sustituido por `#03` (`55e18a28`), más genérico. |
| [`Shotgun` · `bec49e6f`](https://sketchfab.com/3d-models/bec49e6f99e347cbb60e6390b2c4202c) | JonathanSteylaerts | Reserva (sin animación) | Muy buena madera PBR (`9.300` tris), pero **no trae animación de recarga**. Sustituida por `#02` (`c3d3cf42`). |
| [`Sniper` · `cdefd833`](https://sketchfab.com/3d-models/cdefd833b4b5407ba32c53c9e7f50cae) | bumstrum | Sustituido por `#04` | Mismo modelo que `#04` pero sin la animación `allanims`. |
| [`shotgun animated` · `226237e0`](https://sketchfab.com/3d-models/226237e0f49c4f69a9fc5a78df6a236c) | bumstrum | Descartado frente a `#02` | Estilo táctico negro con culata plegable; `#02` (`c3d3cf42`) tiene madera, cubrecñón perforado y mejor estética clásica urbana. |
| [`rifle Animated` · `452f1533`](https://sketchfab.com/3d-models/452f1533cdf74333aefe53b85050ddc3) | bumstrum | Descartado frente a `#03` | Similar a `#03` pero menos detallado en culata/guardamanos y sin freno de boca perforado. |
| Quaternius / Kenney | — | Descartados | Rechazados por no ser suficientemente realistas. |

---

## Siguiente paso

A la espera del **visto bueno de la persona dueña** sobre estas 4 armas PBR con recarga animada antes de buscar el resto del catálogo o empezar la Entrega 2.
