# Madrid Neón

Juego 3D de ciudad abierta para jugar en el móvil desde el navegador. Original: historia, personajes, gráficos y música propios. La ciudad es una versión libre y simplificada del centro de Madrid, convertido en isla.

- Mapa con las calles principales del centro (Gran Vía, Alcalá, Paseo del Prado, Bailén…), glorietas y monumentos: Sol, Plaza Mayor, Cibeles, Neptuno, Puerta de Alcalá, Palacio Real, Debod, Retiro, Atocha, Las Ventas y las Cuatro Torres.
- Base militar (este), aeródromo de la Casa de Campo (oeste) e isla del Tesorillo (sur).
- Historia en tres actos y epílogo, 12 misiones. Protagonistas: Nico Salcedo y Vera Montoya, cada uno con su vida: solo van juntos en las misiones de los dos. Al cambiar de personaje (⇄ o C), el otro aparece en casa o en plena ocurrencia (`vidas.js`).
- Luz nocturna (`luces.js`): farolas, faros, frenos, sirenas y explosiones alumbran suelo, fachadas, gente y coches. Con la suspensión, un coche que pisa un bache te deslumbra (Menú → Deslumbramiento para suavizarlo).
- Metro por dentro (`metro.js`): 12 estaciones con vestíbulo, tornos, escaleras mecánicas, andenes, viajeros y trenes en los que se viaja parada a parada. Línea, rótulos y trenes inventados.
- Modo película en los diálogos: planos cortos, fondo desenfocado, caras con gestos, parpadeo y labios que siguen el texto. Se puede saltar.
- Un atraco que se planifica: plan, equipo, reconocimiento, preparativos y coche de huida cambian el golpe y el reparto.
- Conversación con cualquier peatón, encargos y cuatro vecinos con historia propia.
- 18 interiores: Museo del Prado, Palacio Real, catedral, mercado, Atocha, tablao, chocolatería, taberna, banco, casino, discoteca y más. Taller sin bajar del coche.
- Metro y trenes para moverse por el mapa, y combates en Las Ventas.
- A pie, en coche, moto, lancha, helicóptero, avioneta, caza y tanque, con paracaídas y rampas de salto.
- Atracos en los negocios, policía que baja del coche a detenerte y caídas con física de cuerpos articulados.
- Modo online para hasta 8 jugadores, con salas privadas por código y salas públicas.
- Armas: bate, pistola, escopeta, subfusil, fusil, rifle de precisión, granadas y lanzacohetes, con modelos propios sin marcas, fogonazo, retroceso y sonido distinto.
- Negocios que comprar, tuning, trucos, trabajo de taxista, policía con estrellas (los delitos menores solo cuentan si alguien llama), 10 objetos ocultos, mapa con GPS y ciclo de día y noche.
- Sol, sombras, cielo, reflejos y texturas generados por código, con cuatro niveles de calidad (de alta a mínima) que se ajustan solos o desde el menú.
- La partida se guarda en el navegador.

Es HTML y JavaScript sin paso de compilación. Para publicarlo: Settings → Pages → Deploy from a branch → `main` / `(root)`.

Teclado: WASD, J, K o Mayús (correr o frenar), espacio, L, F (fuego o mira), Enter (subir y bajar de vehículos), E (acción), 1-2-3 (hablar, provocar, atracar), R (emisora), C (cambiar de personaje), M, Esc.

## Probar misiones

«Probar misiones», en el inicio o en el menú, abre un navegador (`pruebas.js`) para empezar cualquier misión, capítulo de vecinos, ocurrencia o lugar. No modifica la partida guardada. Enlaces directos: `#pruebas`, `#mision-7`, `#vida-trono`, `#metro-1`.

## Online

Los navegadores se conectan entre sí por WebRTC. Quien crea la sala hace de anfitrión; para encontrarse se usa el servidor público gratuito de PeerJS. Cada jugador tiene su propio tráfico y su propia policía. Al ser conexión directa, los jugadores de una sala pueden llegar a ver la IP de los demás, y algunas redes móviles o de empresa la bloquean.

Usa [three.js](https://threejs.org) r128 (licencia MIT), incluido en `three.min.js`.

Usa [PeerJS](https://peerjs.com) 1.5.5 (licencia MIT), incluido en `peerjs.min.js`; solo se descarga al entrar en el modo online.

La planta, parte de las alturas y algunos colores de los edificios de La Latina vienen de [OpenStreetMap](https://www.openstreetmap.org/copyright): © colaboradores de OpenStreetMap, vía Overture Maps, licencia ODbL 1.0. La base derivada (`src/contenido/barrio_latina.js`) se ofrece con esa misma licencia. Fachadas, tiendas y rótulos son diseño propio.

Las alturas del terreno (`src/contenido/relieve.js`) son aproximadas y salen de [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen, alojado en AWS). Producido con datos e información de Copernicus financiados por la Unión Europea: capas EU-DEM.

## Comprobar un cambio

`herramientas/revision/capturar.js` genera `revision.html`, una web de un solo archivo que se abre con doble clic. Compara dos versiones del juego: imágenes con una barra para deslizar entre el antes y el después, sonidos, comportamientos medidos y pruebas.

```
npm install -g playwright && npx playwright install chromium
NODE_PATH=$(npm root -g) node herramientas/revision/capturar.js HEAD~1 HEAD
```
