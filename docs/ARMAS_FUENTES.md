# Fuentes y selección de armas (Entrega 1)

> **Estado:** Entrega 1 lista para revisión de la persona dueña (NO se ha tocado `src/`).
> **Rama:** `agy/armeria` (salida de `origin/reestructura` @ `1868a68`).
> **Hoja de fotos para móvil (`343,2 KB` total):** [`docs/armas/candidatas_1.jpg`](armas/candidatas_1.jpg) (`#01–#10`, `189,7 KB`) y [`docs/armas/candidatas_2.jpg`](armas/candidatas_2.jpg) (`#11–#18`, `153,5 KB`).

---

## Resumen rápido

- **Familia principal recomendada:** **Quaternius — *50+ LowPoly Guns*** (`#01–#15`), empaquetado en [`Touhid-HZ/shooter-asset-library`](https://github.com/Touhid-HZ/shooter-asset-library). Las 15 armas comparten exactamente la misma silueta, lenguaje de biseles y acabados (metal, metal oscuro, madera, polímero). **1.176,3 KB (`1,15 MB`)** entre las 15.
- **Complemento para pesadas / cuerpo a cuerpo alternativo:** **Kenney — *Weapon Pack*** (`#16–#18`), también en `Touhid-HZ/shooter-asset-library`. Estilo algo más grueso/simplificado que Quaternius, útil para cubrir granada y lanzacohetes si se quiere sustituir la geometría procedural actual.
- **Peso total de las 18 candidatas:** **`1.381,9 KB` (`1,35 MB`)** y **`24.174` triángulos** (muy por debajo del tope de `2,5 MB` de `docs/ARMERIA.md`).
- **Licencia leída directamente en la fuente:** `ATTRIBUTION.md` de `Touhid-HZ/shooter-asset-library` declara explícitamente **Creative Commons CC0 1.0 Universal (dominio público)** para todos los modelos de Kenney ([kenney.nl](https://kenney.nl)) y Quaternius ([quaternius.com](https://quaternius.com)).

![Candidatas 1/2 (#01–#10)](armas/candidatas_1.jpg)
![Candidatas 2/2 (#11–#18)](armas/candidatas_2.jpg)

---

## Tabla de candidatas (`#01–#18`)

> Todos los nombres de la columna «Nombre inventado» son ficticios en español (sin marcas reales). Los nombres originales solo aparecen en «Archivo original» como referencia técnica de procedencia.

| N.º | Foto | Nombre inventado | Familia | Autor | Enlace al original | Licencia (leída en fuente) | Triángulos | Peso | Piezas móviles separadas |
| --- | --- | --- | --- | --- | --- | --- | ---: | ---: | --- |
| **#01** | `candidatas_1.jpg` | **Gorrión 9** | Pistola ligera | Quaternius | [quaternius.com](https://quaternius.com) · `q-guns50-pistol-2.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/q-guns50-pistol-2.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 1.200 | 64,8 KB | **No** (mallas por material: `LightMetal`, `Black`, `Metal`, `Wood`) |
| **#02** | `candidatas_1.jpg` | **Yunque .45** | Pistola pesada | Quaternius | [quaternius.com](https://quaternius.com) · `q-guns50-pistol-6.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/q-guns50-pistol-6.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 1.878 | 94,0 KB | **No** (`LightMetal`, `Black`, `Metal`) |
| **#03** | `candidatas_1.jpg` | **Tambor .357** | Revólver | Quaternius | [quaternius.com](https://quaternius.com) · `q-guns50-revolver-3.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/q-guns50-revolver-3.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 1.438 | 76,5 KB | **No** (`Grey`, `Metal`, `LightMetal`, `DarkWood`) |
| **#04** | `candidatas_1.jpg` | **Avispa Compacta** | Subfusil | Quaternius | [quaternius.com](https://quaternius.com) · `q-guns50-submachinegun-2.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/q-guns50-submachinegun-2.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 1.374 | 69,8 KB | **No** (`Grey`, `Black`, `Metal`, `DarkMetal`) |
| **#05** | `candidatas_1.jpg` | **Galgo SM** | Subfusil | Quaternius | [quaternius.com](https://quaternius.com) · `q-guns50-submachinegun-5.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/q-guns50-submachinegun-5.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 1.440 | 75,3 KB | **No** (`Black`, `Grey`, `Metal`, `DarkMetal`) |
| **#06** | `candidatas_1.jpg` | **Cerrojo 12** | Escopeta corredera | Quaternius | [quaternius.com](https://quaternius.com) · `q-guns50-shotgun-1.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/q-guns50-shotgun-1.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 1.270 | 66,2 KB | **No** (`Black`, `DarkMetal`, `Metal`, `LightMetal`) |
| **#07** | `candidatas_1.jpg` | **Recortada Dos** | Escopeta dos cañones | Quaternius | [quaternius.com](https://quaternius.com) · `q-guns50-shotgun-sawedoff.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/q-guns50-shotgun-sawedoff.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 956 | 55,2 KB | **No** (`DarkWood`, `Metal`, `Wood`, `Black`, `DarkMetal`) |
| **#08** | `candidatas_1.jpg` | **Lince Corto** | Fusil compacto | Quaternius | [quaternius.com](https://quaternius.com) · `q-guns50-bullpup-1.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/q-guns50-bullpup-1.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 2.782 | 149,2 KB | **No** (`MainLight`, `Main`, `MainDark`) |
| **#09** | `candidatas_1.jpg` | **Cierzo M1** | Fusil de asalto | Quaternius | [quaternius.com](https://quaternius.com) · `q-guns50-assaultrifle2-1.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/q-guns50-assaultrifle2-1.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 1.930 | 130,4 KB | **No** (`MainLight`, `MainDark`, `Main`) |
| **#10** | `candidatas_1.jpg` | **Batalla 76** | Fusil de batalla | Quaternius | [quaternius.com](https://quaternius.com) · `q-guns50-assaultrifle2-4.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/q-guns50-assaultrifle2-4.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 1.372 | 88,6 KB | **No** (`MainLight`, `MainDark`, `Main`) |
| **#11** | `candidatas_2.jpg` | **Roble 7.62** | Fusil clásico (madera) | Quaternius | [quaternius.com](https://quaternius.com) · `q-guns50-assaultrifle-2.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/q-guns50-assaultrifle-2.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 1.306 | 73,0 KB | **No** (`DarkWood`, `Metal`, `DarkMetal`, `Black`, `Wood`) |
| **#12** | `candidatas_2.jpg` | **Halcón Cerrojo** | Precisión cerrojo | Quaternius | [quaternius.com](https://quaternius.com) · `q-guns50-sniperrifle-5.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/q-guns50-sniperrifle-5.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 1.690 | 96,1 KB | **No** (`Glass`, `Grey`, `Black`, `Metal`, `LightMetal`) |
| **#13** | `candidatas_2.jpg` | **Águila Semi** | Precisión semiauto | Quaternius | [quaternius.com](https://quaternius.com) · `q-guns50-sniperrifle-2.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/q-guns50-sniperrifle-2.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 1.732 | 97,3 KB | **No** (`Glass`, `Grey`, `LightMetal`, `DarkMetal`, `Black`) |
| **#14** | `candidatas_2.jpg` | **Hoja Retiro** | Cuerpo a cuerpo | Quaternius | [quaternius.com](https://quaternius.com) · `q-guns50-bayonet.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/q-guns50-bayonet.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 240 | 17,0 KB | N/A (pieza única) |
| **#15** | `candidatas_2.jpg` | **Filo Táctico** | Cuerpo a cuerpo | Quaternius | [quaternius.com](https://quaternius.com) · `q-guns50-bayonet-2.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/q-guns50-bayonet-2.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 368 | 22,8 KB | N/A (pieza única) |
| **#16** | `candidatas_2.jpg` | **Cuchillo Puerto** | Cuerpo a cuerpo (alt.) | Kenney | [kenney.nl](https://kenney.nl) · `k-weapon-knife-sharp.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/k-weapon-knife-sharp.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 1.288 | 77,8 KB | N/A (pieza única) |
| **#17** | `candidatas_2.jpg` | **Piña M-01** | Pesada · Granada | Kenney | [kenney.nl](https://kenney.nl) · `k-weapon-grenade.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/k-weapon-grenade.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 548 | 41,4 KB | N/A (`grip` separado) |
| **#18** | `candidatas_2.jpg` | **Tubo Bazoca** | Pesada · Lanzacohetes | Kenney | [kenney.nl](https://kenney.nl) · `k-weapon-rocketlauncher.glb` ([repo](https://github.com/Touhid-HZ/shooter-asset-library/blob/main/assets/weapons/k-weapon-rocketlauncher.glb)) | CC0 1.0 (`ATTRIBUTION.md`) | 1.362 | 86,4 KB | **Parcial** (`Group` internos) |

*(El bate actual del juego se mantiene sin cambios según `docs/ARMERIA.md`.)*

---

## Accesorios CC0 de la misma familia (Quaternius)

Disponibles en el mismo pack `50+ LowPoly Guns` (CC0 1.0), listos por si se quieren usar en las vitrinas de la armería o como mejoras futuras:

| Archivo | Tipo | Triángulos | Peso |
| --- | --- | ---: | ---: |
| `q-guns50-silencer-1.glb` | Silenciador estándar | 248 | 13,5 KB |
| `q-guns50-silencer-2.glb` | Silenciador táctico | 608 | 35,1 KB |
| `q-guns50-silencer-3.glb` | Silenciador largo estriado | 832 | 41,3 KB |
| `q-guns50-scope-1.glb` | Mira óptica 1 | 412 | 25,3 KB |
| `q-guns50-scope-2.glb` | Mira óptica 2 | 468 | 29,9 KB |
| `q-guns50-scope-3.glb` | Mira óptica 3 | 428 | 26,3 KB |
| `q-guns50-flashlight.glb` | Linterna de carril | 156 | 9,8 KB |
| `q-guns50-grip.glb` | Empuñadura delantera | 796 | 47,6 KB |
| `q-guns50-bipod.glb` | Bípode | 476 | 28,7 KB |
| `q-guns50-stock.glb` | Culata plegable | 170 | 8,4 KB |
| `q-guns50-tripod.glb` | Trípode | 648 | 38,7 KB |

---

## Descartados / origen incompleto

Cumpliendo la norma de `docs/ARMERIA.md` (*«Descarta lo que no tenga autor o licencia claros ni lo que salga de juegos comerciales»*):

1. **`Godot-Dojo/Deprecated-Godot-XR-Weapons`** — **EN CUARENTENA / NO USAR COMO PRINCIPAL.**
   - **Lo bueno:** muy alto nivel de detalle (1.795–4.888 tris) y **sí tiene piezas móviles separadas** (`Magazine`, `Slide`, `Trigger`, `Hammer`, `Bolt`, `Drum`, `Barrel`, `Ejection_Port`, `Charging_Handle`, `Scope`, `Safety`, `Selector_Switch`).
   - **Por qué se descarta:** el repositorio lleva licencia **MIT (`Copyright (c) 2022 Godot Dojo`)**, mientras que los archivos `.gltf` declaran `'copyright': 'CC0 Public Domain'` en su cabecera —con errata `'CCO Public Domain'` en `sniper.gltf`— y **no incluyen el nombre del autor original de los modelos ni enlace a la fuente**. Sin procedencia verificada no es seguro incluirlos.
2. **`k-blaster-*` (Kenney Blaster)** — **DESCARTADO.**
   - Son lanzadores de juguete / ciencia ficción de espuma de colores. No encajan con la estética urbana de Madrid.
3. **Variantes restantes de `k-weapon-*` (pistola, uzi, francotirador, lanzallamas)** — **DESCARTADAS.**
   - Geometría mucho más cúbica/cartoon que Quaternius; solo se proponen `#16` (como alternativa de cuchillo) y `#17–#18` (pesadas) donde Quaternius no tiene equivalente.

---

## Lo flojo / riesgos honestos para la Entrega 2

1. **Sin piezas móviles separadas en Quaternius (`#01–#15`):** las mallas vienen separadas por *material* (`LightMetal`, `Metal`, `DarkMetal`, `Wood`, `DarkWood`, `Black`, `Grey`, `Glass`), no por *pieza mecánica*. Esto significa que la animación de recarga tendrá que hacerse por **movimiento del conjunto del arma** (bajada/inclinación/golpe de recarga) o separando mallas manualmente si se desea deslizar un cargador.
2. **Colores `baseColorFactor` originales muy oscuros:** en los `.glb` originales de Quaternius los metales vienen en lineal `0.023–0.098` (casi negro puro en los PNG de muestra del repo). **Para las hojas de fotos de esta Entrega 1** se renderizaron con iluminación de estudio en Three.js reasignando los tonos por nombre de material para apreciar cada bisel, raíl y madera. En la Entrega 2 habrá que aplicar el mismo ajuste de materiales PBR (o paleta propia) para que las armas no se vean negras dentro del juego.
3. **Contraste de estilo Kenney vs Quaternius (`#16–#18`):** la granada (`#17`) y el lanzacohetes (`#18`) de Kenney tienen líneas algo más blandas y gruesas que los fusiles de Quaternius. Se han marcado en **ámbar** en la hoja de fotos para que la persona dueña decida si entran o si se mantienen las piezas actuales de `granada`/`lanzacohetes`.
4. **Cuerpo a cuerpo duplicado (`#14`, `#15`, `#16`):** hay 3 candidatos para los 2 huecos (además del bate) para que Santi elija los 2 que más le gusten.

---

## Qué necesitamos antes de la Entrega 2

Que la persona dueña elija los números (p. ej. *«todas menos #16»*, o sustituciones puntuales entre las variantes de `q-guns50-*` si prefiere otra silueta) y confirme si quiere mantener o cambiar `#17` (granada) y `#18` (lanzacohetes). En cuanto dé el visto bueno, empezamos la **Entrega 2** (armas en mano, recarga, armería y selector radial).
