# El Banco de España del juego

![Plano](banco-plano.svg)

Crema: público. Verde: solo personal. Rojo y malva: alta seguridad (malva, en el sótano). Puntos: azul, tarjeta; rojo, clave o mano; violeta, timbre; oro, la cámara; naranja, conducto y librería secreta.

**Recorrido.** Vestíbulo → patio → filtro (tarjeta) → galería. De ahí, dos caminos:
- **Oficinas:** becarios → jefatura → subdirección (la clave está en su mesa) → secretaría → director (timbre) → librería → pasadizo → archivo.
- **Seguridad:** descanso → pasillo (tarjeta) → rellano (clave), o a gatas por el conducto → escalera → cuerpo de guardia → ronda (mano, o la rejilla de máquinas) → láseres → antesala → Cámara del Oro. Se sale por el montacargas del archivo.

## Contrato para las zonas

- Medidas, puertas, `SITIOS_B` y cámaras: `src/contenido/banco.js`. **No se cambian** desde una zona; si algo no cabe, se apunta.
- Cada zona es un archivo `src/juego/banco/<zona>.js` con `zonaBanco({...})` (campos en `registro.js`). Si pasa de unas 300 líneas, se parte en `<zona>_<parte>.js`, que se importa en `src/main.js` justo antes de su zona.
- Se amuebla con `kit.js`: `K.c`, `K.g`, `K.cil`, `K.torno`, `K.geo`, `K.lamina`, `K.hoja`… En lotes (`K.c` y compañía) sale casi gratis; `K.lamina` y `K.suelto` cuestan un dibujo cada una: pocas y con textura compartida.
- Materiales: `noble oficina hormigon acero` (paredes), `marmol loseta madera moqueta cemento` (suelos), `liso metal luz`. Una zona añade los suyos en `materiales(M)` con nombre propio (`zona_nombre`).
- `K.luz` solo brilla; lo que alumbra es `K.foco`. Cada foco tiene que estar donde haya una lámpara visible.
- Los muebles que deban frenar el paso llevan `K.solido`. Hay que dejar al menos 1,3 m libres delante de cada puerta y un camino de 1,2 m entre todas las puertas de una sala: los vigilantes van en línea recta de puerta a puerta. Un mueble de 0,8 a 1,2 m sirve de parapeto; de más de 1,5 m, tapa la vista.
- `gente`: `{q:'guardia'|'empleado'|'cliente', id, r:[[x, z, giro, postura, segundos],…], ropa:[camisa, pantalón], look:{v:0-11}, chaleco:1, nace(p){}}`. Posturas en `POSES`; `banco` es sentado, con el asiento a 0,42 m.
- Nada de hojas en blanco ni mesas vacías: cada papel, pantalla, cuadro y etiqueta lleva su dibujo legible, con texto propio.
- Presupuesto en calidad alta: menos de 250 dibujos y 450 000 triángulos en total desde cualquier punto; en mínima (`gfx.low`), la mitad de detalle.
- Todo inventado: ni marcas, ni personas, ni cuadros o esculturas existentes, ni escenas de películas.
