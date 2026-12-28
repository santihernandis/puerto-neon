# Fallos del mapa — Revisión por zonas

Solo lista de fallos confirmados **con números y con ojos**. No se ha modificado nada en `src/`.

| # | Zona | Coordenadas (x, z) | Tipo | Gravedad | Qué pasa | Archivo probable | Foto |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 001 | Sol y calle Mayor (Plaza Mayor) | `(-283, 45.5)` (todos los soportales) | Flotante / visibilidad | **Media** | Los farolillos bajo los soportales se ven colgados en el aire **sin tirante**: la pantalla luminosa (`es.torno`) sigue dibujándose cuando los tirantes de hierro (`me.hueso`) se ocultan por estar dentro de `MAYOR.menudo` (alcance 62 m). | `src/mundo/mayor.js` (líneas 47 y 96–101) | [`001.jpg`](fallos/001.jpg) |
| 002 | Sol y calle Mayor (Mercado de San Miguel) | `(-368.5, 26.8)` | Flotante | **Media** | En el hueco de la puerta norte del mercado no se dibuja el zócalo ni la repisa, pero sí los 3 parteluces verdes (`o.box` con centro en `y=3.6` y altura `4.2`), por lo que sus extremos inferiores quedan **cortados en el aire a 1,5 m del suelo**. | `src/mundo/mayor.js` (línea 83) | [`002.jpg`](fallos/002.jpg) |
| 003 | Sol y calle Mayor (entorno sur de Sol / Carretas) | `(-174.8, 90.0)` y `(-172.7, 90.0)` | Choque / geometría | **Media** | Los coches aparcados (`InstancedMesh`) aparecen **sin ruedas** (pasos de rueda vacíos) y el rayo horizontal a `0,5 m` confirma que **no tienen sólido** en ese punto (se atraviesan). | `src/mundo/calzada.js` / `src/vehiculos/` | [`003.jpg`](fallos/003.jpg) |
| 004 | Sol y calle Mayor (entorno sur de Sol / Carretas) | `(-174, 96)` | Solapamiento / resto visual | **Baja** | El rótulo luminoso «Bar El Calamar» se monta justo sobre el toldo y sobre la banda de los rótulos inferiores («BAR EL CODO» / «TABERNA») y recorta parte de las ventanas del primer piso. | `src/mundo/fachadas.js` / `src/contenido/locales.js` | [`004.jpg`](fallos/004.jpg) |

## Notas de cobertura — Sol y calle Mayor
- **Qué se ha comprobado:** escaneo numérico con `herramientas/analisis/revisa_mapa.js` (sobre el entorno de revisión equivalente en Playwright) y revisión visual directa de capturas limpias (sin HUD, a `1,6 m` de altura) en Puerta del Sol (estatua, Casa de Correos, ballena del metro, fuente), calle Mayor (tramos peatonal y de coches hasta Almudena), Plaza Mayor (centro, este y oeste), Mercado de San Miguel (norte, oeste y fachada de puerta), calle del Arenal y entorno sur (`z=90..96`).
- **Qué NO está verificado todavía:**
  - La comprobación automática de **paredes invisibles** devolvió falsos positivos masivos (159) porque el filtro del raycaster descartó la malla combinada global (`Batch`) cuando su caja superaba `1500x1500 m`. Se ajustará en la próxima zona antes de fiarse de ese contador.
  - La prueba automática de **escaleras/rampas/bordillos** caminando con `input` y `update(1/30)` no se ha incluido aún en esta primera entrega.
- **Siguiente zona:** La Latina.
