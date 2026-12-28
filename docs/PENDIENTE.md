# Por dónde seguir (28 de diciembre de 2026)

`reestructura` tiene todo lo unido. La batería completa de pruebas no se ha pasado desde que se unieron el capítulo del Prado y las escenas nuevas; sí las que tocan a cada cambio.

## Ramas a medias
- **`prado-p`**: pulido de las misiones 22 y 23, cortado a medias y sin probar. Empezar por `node herramientas/analisis/importes.js` (dos veces) y ver las fotos.
  Lista: uniformes de los guardias de la bóveda, carga de la camioneta reconocible, aviso corto al perforar con señal de temblor, fondo negro en las escenas de la taberna, tablones, manguera y salitre de la carbonería, cámara que esquive el arco, menos triángulos en mínima (tope 40.000), medir conduciendo el plazo de 100 s, comprobar el sigilo de la bóveda y el cambio de personaje en la excavadora.
- **`prado-v`**: voces. Hay candidatas para la voz de Inés en `herramientas/voces/pendiente/` (sin elegir) y la lista de frases que faltan, unas 105 de las misiones 20 a 23. Ninguna grabada. La prueba `voces` falla hasta entonces.

## Fallos del mapa (los apunta Antigravity en `agy/revision-mapa`, `docs/FALLOS_MAPA.md`)
1. Escalinatas que se atraviesan: Banco de España, San Francisco, Prado oeste y estanque del Retiro. Almudena, por confirmar.
2. Un bloque de pisos tapa el pórtico del Palacio de Cibeles: centro (188.8, -126.1).
3. Toldos sobre los rótulos en toda la ciudad: `src/mundo/madrid.js:256`.
4. Plaza Mayor (piezas sin soporte, balcones sin barrotes), San Miguel (marcos cortados), Bar El Calamar (rótulos montados), El Rastro (toldos cruzados), Callao (marquesina encajada), Puerta de Alcalá (la base pisa la calzada).
5. Puente de la Base: dos rocas en mitad de la calzada. Jardines de Sabatini: farolas sin poste. Sin comprobar por Claude.
Lista completa; falta que Santi la vea para repartir los arreglos.

## Después
- Pasar todas las pruebas, enseñar el capítulo en vídeo a Santi y hacer la página de revisión.
- Coches nuevos: 12 de 27 hechos; los siguientes, `blindado` y `furia`.
- Cuerpos antiguos que quedan: salas privadas del banco y soldados.
- Rodillas en las caídas (`src/personajes/ragdoll.js`) y repaso del resto de animaciones.
