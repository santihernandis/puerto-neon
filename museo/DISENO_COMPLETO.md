# Diseño en Profundidad · Museo del Prado, Sótano Acorazado y Golpe del Túnel

Documento maestro de arquitectura, mecánicas de seguridad ×2, excavación del túnel, narrativa y plan de entregas para el Museo del Prado en `agy/museo`.

---

## 1. Arquitectura de Dos Plantas (23 salas · ~2.950 m²)

Todo el conjunto comparte origen `OX_M = 3300`.
- **Planta Noble (Nivel 0):** `y = 0,0 m`.
- **Sótano (Nivel -1):** `y = -6,0 m` (`SOTANO_M = -6`).
- **Visibilidad (`veSalasM`):** solo se renderizan las salas visibles desde la sala actual (máximo 2–3 saltos por puertas abiertas) y nunca se mezclan ambas plantas salvo en el tramo de la Escalera Monumental `E1`.
- **Presupuesto garantizado desde cualquier punto:** ≤ 150 dibujos y ≤ 200.000 triángulos en alta; mitad de detalle en `gfx.low`.

### 1.1 Planta Noble · Nivel 0 (+0,0 m) — 11 salas

| ID | Sala | Coordenadas `[x0, x1, z0, z1]` | Medidas / Alto | Acceso | Contenido clave |
| --- | --- | --- | --- | --- | --- |
| `galeria` | 1. Galería Central *(Hecha)* | `[-5, 5, -14, 14]` | 10 × 28 m · h 7,8 | Público | Claraboya cenital, taquilla, Tiziano, El Greco (Anselmo 2,5°), Rubens, Van der Weyden, Durero |
| `meninas` | 2. Sala de Las Meninas *(Hecha)* | `[5, 17, -8, 8]` | 12 × 16 m · h 7,2 | Público | Ábside columnado, *Las meninas*, *Breda*, *Hilanderas*, *Baco*, banco central, caballete Amparo |
| `rotonda` | 3. Rotonda Norte | `[-7, 7, -26, -14]` | 14 × 12 m · h 8,5 | Público | Cúpula con óculo, estatua central en bronce, **Escalera Monumental (`E1`)** hacia el sótano |
| `flamencos` | 4. El Bosco y Flamencos | `[-16, -5, -10, 2]` | 11 × 12 m · h 5,5 | Público | **Tríptico 3D articulado** de *El jardín de las delicias* (alas abatibles), Brueghel, Patinir |
| `renacimiento` | 5. Renacimiento Italiano/Alemán | `[-16, -5, 2, 12]` | 11 × 10 m · h 5,5 | Público | Fra Angelico (*La Anunciación*), Rafael (*El Cardenal*), zócalo azul pizarra |
| `goya` | 6. Sala Goya · Historia y Majas | `[7, 21, -22, -8]` | 14 × 14 m · h 6,5 | Público | *El 3 de mayo*, *El 2 de mayo*, *La familia de Carlos IV*, *La maja vestida* y *desnuda* |
| `negras` | 7. Gabinete de Pinturas Negras | `[21, 29, -20, -10]` | 8 × 10 m · h 4,8 | Público | Paredes gris plomo, focos dramáticos: *Saturno*, *Perro semihundido*, *Duelo a garrotazos* |
| `barroco` | 8. Barroco Español | `[-17, -7, -24, -14]` | 10 × 10 m · h 5,5 | Público | Tenebrismo: Ribera (*San Felipe*), Zurbarán (*Agnus Dei*) |
| `escultura` | 9. Galería de Escultura | `[5, 17, 8, 16]` | 12 × 8 m · h 5,5 | Público | Pedestales de mármol con esculturas clásicas torneadas (`K.torno`), bancos de descanso |
| `restauracion` | 10. Taller de Restauración | `[-15, -5, -33, -24]` | 10 × 9 m · h 3,6 | Personal | Mesa con lupa, frascos de barniz, cuadro a medio limpiar, **Trampilla Secreta 1819 (`T1`)** |
| `almacen` | 11. Almacén de Peines | `[-5, 7, -34, -26]` | 12 × 8 m · h 3,6 | Seguridad | Peines metálicos correderos que se sacan/empujan, **Montacargas de Obras (`M1`)** hacia S7 |

### 1.2 Planta Inferior / Sótano · Nivel -1 (-6,0 m) — 12 salas en 4 anillos

| ID | Sala | Coordenadas `[x0, x1, z0, z1]` | Medidas / Alto | Anillo / Seguridad | Función y elementos clave |
| --- | --- | --- | --- | --- | --- |
| `s_egipto` | S1. Egipto y Antigüedad | `[-6, 6, 4, 16]` | 12 × 12 m · h 4,8 | Anillo 1 · Público | Llegada de la Escalera `E1`. Sarcófago de granito, columnas papiriformes, ánforas en penumbra |
| `s_delfin` | S2. Tesoro del Delfín y Románico | `[-18, -6, 6, 16]` | 12 × 10 m · h 4,8 | Anillo 1 · Público | Vitrinas acorazadas con copas torneadas de cristal de roca y oro; **vitrina con falso fondo → Conducto S11** |
| `s_oficinas` | S3. Oficinas y Archivo Catálogo | `[-6, 6, -6, 4]` | 12 × 10 m · h 3,4 | Anillo 2 · Personal | Puerta con tarjeta + arco detector desde S1. Estanterías móviles, puestos de catalogación, café |
| `s_direccion` | S4. Dirección Subterránea | `[-17, -6, -6, 4]` | 11 × 10 m · h 3,4 | Anillo 2 · Personal | Llegada de Trampilla `T1`. Caja fuerte con **código rotatorio de 6 dígitos** y **planos de la red de gas y del muro débil** |
| `s_gas` | S5. Climatización y Gas Halón | `[-17, -6, -15, -6]` | 11 × 9 m · h 3,4 | Anillo 2 · Técnico | Depósitos presurizados de **Gas Halón**, manómetros legibles y **Rueda de Purga Manual** (desactiva el gas de S9 y S10) |
| `s_cuartel` | S6. Cuartel y Armería Táctica | `[6, 18, -6, 5]` | 12 × 11 m · h 3,6 | Anillo 3 · Seguridad ×2 | 4–6 guardias tácticos con **metralleta**, chaleco pesado y visión nocturna. Armero con **Máscaras Antigás** robables |
| `s_control` | S7. Centro Neurálgico | `[6, 18, -15, -6]` | 12 × 9 m · h 3,6 | Anillo 3 · Seguridad ×2 | Llegada del Montacargas `M1`. Muro de **16 monitores en vivo**. Consola: bucle cámaras (45 s), apagar baldosas/láseres, registro sísmico |
| `s_laseres` | S8. Corredor Láser 3D y Acústico | `[-6, 6, -15, -6]` | 12 × 9 m · h 3,8 | Anillo 3 · Letal | **4 cámaras en las 4 esquinas**, cortina láser móvil 3D (horizontales + diagonales) y **baldosas de presión acústica** |
| `s_esclusa` | S9. Esclusa Biométrica Estanca | `[-4, 4, -22, -15]` | 8 × 7 m · h 3,8 | Anillo 3 · Estanca | Doble puerta estanca de 40 cm (bloqueo mutuo). **Retina + Código 6 dígitos + Peso exacto**. Trampa de gas si se falla/fuerza |
| `s_boveda` | S10. Bóveda Cero · Secretos de Estado | `[6, 20, -27, -15]` | 14 × 12 m · h 4,5 | Anillo 4 · Acorazada | Puerta circular de titanio 8 t, **4 cámaras en esquinas**, **inundación automática de Gas Halón (30 s)**, 4 Secretos de Estado, archivador hidráulico hacia S12 |
| `s_ducto` | S11. Conducto Técnico (a gatas) | Tramo perimetral `[-18.5]` | 22 × 2 m · h 1,4 | Ruta sigilosa | Conecta el falso fondo de S2 con S5 y el techo de S9. Ventiladores giratorios con interruptor de corte |
| `s_metro` | S12. Andén del Metro Fantasma | `[20, 30, -25, -17]` | 10 × 8 m · h 3,5 | Túnel / Huida | Estación cegada bajo el Paseo del Prado. **Tramo excavable de 3,5 m** hasta el muro Este de S10 y boca de escape a la calle |

---

## 2. Mecánica del Túnel Excavable (`S12 ↔ S10`)

El túnel no es un atajo cosmético: es una **vía completa de entrada y/o huida** con preparación, riesgo sísmico real y construcción progresiva en 3D.

### 2.1 Acceso al punto de excavación
- **Desde fuera (calle):** una **trampilla de alcantarilla / acceso técnico de metro** en la calle trasera del Prado (Paseo del Prado / Ruiz de Alarcón) permite bajar directamente a `S12. Andén del Metro Fantasma` una vez descubierta su ubicación (mediante los planos de `S4` o el encargo del golpe).
- **Desde dentro (Bóveda Cero `S10`):** al fondo de la pared Este (`x = 20, z = -21`), un **archivador metálico hidráulico** oculta el muro de contención de hormigón antiguo.

### 2.2 Fases jugables de la excavación
1. **Localizar el punto débil:** en `S4 Dirección Subterránea` (o `S3 Archivo`), los planos geotécnicos revelan que la pared Este de `S10` linda con un muro de ladrillo de 1924 de la antigua galería del metro, sin malla de acero.
2. **Perforación en 4 tramos (3,5 m totales):**
   - El jugador acciona la **perforadora silenciosa / martillo hidráulico** en el frente del túnel (`S12`).
   - Cada tramo avanzado (`25 %`, `50 %`, `75 %`, `100 %`) **retira el bloque de tierra/ladrillo en 3D** y coloca automáticamente **marcos de entibado de madera y acero**, polvo en suspensión y bombillas de obra colgantes.
3. **Medidor Sísmico en Tiempo Real:**
   - Mientras perforas, una barra de **Vibración Sísmica (0–100 %)** sube rápidamente si mantienes el taladro pulsado sin pausa.
   - Si supera el **75 %**, salta un aviso amarillo en el **sismógrafo de `S7 Centro Neurálgico`** y un guardia con metralleta acude a patrullar la puerta de `S10`.
   - Si llega al **100 %**, salta la **Alarma General** y se cierran las compuertas estancas (obligándote a escapar por el metro o combatir).
   - **Táctica:** perforar a ráfagas cortas manteniendo la vibración por debajo del 70 %, o desconectar antes los **geófonos sísmicos** desde la consola de `S7`.
4. **Apertura del boquete final (`100 %`):**
   - Al derribar el último tabique detrás del archivador hidráulico de `S10`, entras directamente en la **Bóveda Cero** sin cruzar el Corredor Láser (`S8`) ni la Esclusa (`S9`).
   - **¡Giro de tensión!** El cambio brusco de presión barométrica en `S10` activa automáticamente la **cuenta atrás de 30 segundos de Inundación de Gas Halón**, salvo que previamente hayas purgado la válvula en `S5` (o lleves puesta la **Máscara Antigás** robada en `S6`).

---

## 3. Seguridad ×2 respecto al Banco de España

| Sistema | Banco de España | Sótano del Museo del Prado (×2) | Contramedida del jugador |
| --- | --- | --- | --- |
| **Cámaras** | 1 por sala de paso | **13 cámaras en sótano; las 4 esquinas de S8 y S10 cubiertas** con barrido cruzado | Bucle de 45 s en `S7`, disparo silenciado (alerta guardia a los 20 s) o ángulos muertos agachado |
| **Guardias** | Pistola, `hp 90` | **6 guardias tácticos con metralleta**, chaleco pesado (`hp 130`) y visión nocturna | Sigilo, distracción, uniforme de `S6` o combate táctico cubierto |
| **Láseres** | Haces estáticos intermitentes | **Cortina láser móvil 3D** (horizontales + diagonales giratorias) + **Baldosas de presión acústica** | Caminar despacio/agachado sin correr (`speed < 3.2`) o cortar circuito en `S7` |
| **Puerta principal** | Taladro único | **Esclusa Estanca S9** (doble puerta de bloqueo mutuo) con **Retina + Código 6 dígitos + Peso exacto** | Obtener clave y lente en `S4` + consola `S7`, o rodear por **Conducto S11** o **Túnel S12** |
| **Trampa letal** | Alarma + policía | **Inundación real con Gas Halón** en `S9` y `S10`: niebla verde-ámbar + `-8 HP/s` | Cerrar **Rueda de Purga Manual en `S5`** o equipar **Máscara Antigás** del armero de `S6` |

---

## 4. Secretos de Estado en la Bóveda Cero (`S10`)

Cuatro piezas únicas en vitrinas blindadas y cilindros presurizados, todas con texto legible, animación de recogida y peso/valor en la bolsa:

1. **Expediente «Operación Escorial 1939»** *(cilindro sellado · 45.000 €)*: inventario clasificado de obras evacuadas que oficialmente «se perdieron» y nunca regresaron a inventario público.
2. **El Códice del Subsuelo de Madrid** *(vitrina central · 55.000 €)*: planos históricos originales de los pasadizos subterráneos que conectan el Palacio Real, el Banco de España y el Museo del Prado.
3. **La Caja Negra del Consorcio** *(maletín blindado · 80.000 €)*: discos cifrados y actas que implican al Consorcio de Puerto Neón en operaciones inmobiliarias y financieras ocultas.
4. **Lienzo sin catalogar «La Dama Oculta»** *(doble bastidor presurizado · 60.000 €)*: retrato anónimo del siglo XVII guardado fuera de catálogo por motivos dinásticos.

---

## 5. Cuatro Enfoques Jugables del Golpe

1. **El Túnel (Infiltración + Excavación):** visita de día para localizar planos en `S4` y purgar la válvula de gas en `S5` (o robar máscara en `S6`) → bajar al Metro Fantasma `S12` → excavar el túnel controlando el sismógrafo → entrar por la espalda de `S10`, recoger los 4 secretos y huir por `S12`.
2. **Fantasma Tecnológico (Conducto S11):** abrir el falso fondo de la vitrina en `S2 Tesoro del Delfín` → avanzar a gatas por `S11` parando los ventiladores → purgar gas en `S5` → bucle de cámaras en `S7` → abrir `S10` sin disparar una bala → salir por el Metro Fantasma `S12`.
3. **Disfraz de Seguridad:** entrar por la trampilla `T1` de Restauración → robar uniforme táctico y máscara antigás en `S6` → conseguir clave rotatoria en `S4` → cruzar `S8` y `S9` con credenciales → escapar por `S12` o `M1`.
4. **Asalto Bruto:** entrar armado con máscaras antigás, forzar controles, resistir a los 6 guardias con metralleta en `S6`/`S8` y abrir la bóveda por la fuerza antes de huir por el túnel.

---

## 6. Arquitectura de Código y Plan de Entregas

Todos los módulos nuevos se mantienen **por debajo de 300 líneas** para respetar `npm run dependencias` (`lineasDelMayor <= 338`) y sin tocar ningún archivo reservado por Claude Code.

- **Datos:** `src/contenido/museo.js` (Planta Noble) + `src/contenido/museo_sotano.js` (Sótano, seguridad ×2, secretos y túnel).
- **Motor del museo (`src/juego/museo/`):**
  - `plano.js` (soporte `y = 0` / `y = -6`, rampas en `E1`, `veSalasM` por planta).
  - `mat.js` (materiales nobles + nuevos materiales de sótano: hormigón armado, acero acorazado, granito egipcio, tubería amarilla de gas, ladrillo húmedo del túnel).
  - `cuadros.js` (obras PD-Art + tríptico 3D con bisagras de El Bosco).
  - `salas.js`, `muebles.js` (Planta Noble: Galería, Meninas, Rotonda, Goya, Negras, Flamencos, Renacimiento, Barroco, Escultura, Restauración, Peines).
  - `sotano_obra.js` y `sotano_salas.js` (S1–S12, escalera monumental, vitrinas de Arte Antiguo, oficinas, válvulas de gas, armero, 16 monitores, Bóveda Cero, andén del Metro Fantasma).
  - `seguridad.js` (13 cámaras con conos, 6 guardias con metralleta, láseres 3D, baldosas acústicas, esclusa biométrica, **inundación de Gas Halón** y máscara antigás).
  - `tunel.js` (excavación en 4 tramos 3D con entibado, medidor sísmico en tiempo real, archivador hidráulico y huida a la calle).
  - `personal.js`, `index.js`.

### Hoja de ruta de entregas
1. **Entrega 1 (COMPLETADA · `f9bbce7`):** Galería Central + Sala de *Las Meninas* (10 obras PD-Art WebP), pruebas `museo` y `banco` en verde, fotos alta/día, alta/noche y mínima.
2. **Entrega 2 (Planta Noble completa):** las 9 salas restantes de Nivel 0 (Rotonda Norte + Escalera `E1`, El Bosco con tríptico 3D articulado, Renacimiento, Goya, Pinturas Negras, Barroco, Escultura, Restauración con trampilla `T1` y Almacén de Peines con montacargas `M1`) + descarga de las 16 obras PD-Art restantes.
3. **Entrega 3 (Sótano · Anillos 1 y 2):** Arte Antiguo (`S1 Egipto`, `S2 Tesoro del Delfín` con falso fondo), Oficinas Subterráneas (`S3`, `S4`, `S5` con red y purga de Gas Halón) y Conducto a gatas `S11`.
4. **Entrega 4 (Sótano · Anillos 3 y 4 + Túnel):** Cuartel con guardias de metralleta y máscaras antigás (`S6`), Centro de 16 monitores (`S7`), Corredor Láser 3D y baldosas acústicas (`S8`), Esclusa Biométrica (`S9`), **Bóveda Cero (`S10`) con Inundación de Gas y 4 Secretos de Estado**, y **Excavación del Túnel + Andén del Metro Fantasma (`S12`)**.
