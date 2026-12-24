# Puerto Neón

Juego 3D de ciudad abierta para jugar en el móvil desde el navegador. Original: ciudad, personajes, gráficos y música propios.

- A pie, en coche, moto, lancha, helicóptero, avioneta, caza y tanque, con paracaídas y rampas de salto.
- Ciudad, base militar vigilada (este), aeródromo (oeste) e isla (sur).
- Modo online para hasta 8 jugadores, con salas privadas por código y salas públicas.
- Locales en los que entrar: piso, armería, hamburguesería, ropa, banco, casino, discoteca, hospital, comisaría, concesionario y taller.
- Atracos en cualquier negocio, policía que baja del coche a detenerte y caídas con física de cuerpos articulados.
- Armas: bate, pistola, escopeta, subfusil, fusil, rifle de precisión, granadas y lanzacohetes.
- 10 misiones, negocios que comprar, tuning, trucos, trabajo de taxista, policía con estrellas, 10 objetos ocultos, mapa con GPS y ciclo de día y noche.
- Sol, sombras, cielo, reflejos y texturas generados por código, con cuatro niveles de calidad (de alta a mínima) que se ajustan solos o desde el menú.
- La partida se guarda en el navegador.

Es HTML y JavaScript sin paso de compilación. Para publicarlo: Settings → Pages → Deploy from a branch → `main` / `(root)`.

Teclado: WASD, J, K, espacio, L, F (fuego o mira), E, M, Esc.

## Online

Los navegadores se conectan entre sí por WebRTC. Quien crea la sala hace de anfitrión; para encontrarse se usa el servidor público gratuito de PeerJS. Cada jugador tiene su propio tráfico y su propia policía. Al ser conexión directa, los jugadores de una sala pueden llegar a ver la IP de los demás, y algunas redes móviles o de empresa la bloquean.

Usa [three.js](https://threejs.org) r128 (licencia MIT), incluido en `three.min.js`.

Usa [PeerJS](https://peerjs.com) 1.5.5 (licencia MIT), incluido en `peerjs.min.js`; solo se descarga al entrar en el modo online.
