'use strict';
const URL_ = 'https://santihernandis.github.io/puerto-neon/';
// antes, cambiar de personaje solo intercambiaba a dos personas que iban siempre juntas
const juntos = `CAP.limpia(); S.vera = true; S.time = 13; P.x = 6; P.z = 10; P.a = .4; dressPlayer(); for (let i = 0; i < 20; i++) update(1 / 30); swapHero(); for (let i = 0; i < 20; i++) update(1 / 30); CAP.pinta(P.x + 2.6, 1.9, P.z + 5, P.x + .4, 1, P.z, 45);`;
const vida = (id, cam, h) => `if (typeof VIDAS === 'undefined') { ${juntos} } else { CAP.limpia(); const v = VIDAS.find(k => k.id === '${id}'); S.vera = true; S.hero = v.who; S.time = ${h}; dressPlayer(); montaVida(v); T = 40; for (let i = 0; i < 50; i++) update(1 / 30); const [u, f, y, ty, fov] = ${JSON.stringify(cam)}, q = V_.at(u, f); CAP.pinta(q.x, y, q.z, P.car ? P.x : P.mesh.position.x, (P.car ? 0 : P.mesh.position.y) + ty, P.car ? P.z : P.mesh.position.z, fov); const w = P.car; if (w) exitCar(true); limpiaVida(); clearWanted(); }`;
const e = (titulo, mira, id, cam, h) => ({ titulo, mira: mira + ' Antes: los dos juntos, siempre.', foco: [50, 50], codigo: vida(id, cam, h) });
module.exports = {
  titulo: 'Vidas separadas y navegador de misiones',
  resumen: ['Nico y Vera ya no se siguen: juegas solo. Van juntos únicamente en las misiones de los dos, y al terminar el otro se despide y se marcha.', 'Al cambiar de personaje, una línea de metro sobre el plano te lleva hasta donde esté: en casa o en una de sus ocurrencias (12 de Nico y 13 de Vera).', 'Cada uno conserva su salud, su chaleco, su arma en la mano y su sitio. El dinero y el arsenal son de los dos.', 'Si vuelves antes de 45 segundos, sigue donde lo dejaste.', 'El navegador de misiones empieza cualquier misión, capítulo de vecinos, ocurrencia o lugar sin tocar tu partida.'],
  escenas: [
    { titulo: 'Pasear por la ciudad', mira: 'Antes Vera iba pegada a Nico. Ahora va solo.', foco: [50, 55], codigo: `CAP.limpia(); S.vera = true; S.hero = 0; S.time = 13; P.x = 6; P.z = 10; P.a = .4; dressPlayer(); for (let i = 0; i < 40; i++) update(1 / 30); CAP.pinta(P.x + 1.5, 2.4, P.z + 6.5, P.x + .5, 1, P.z, 48);` },
    e('Al cambiar a Nico: el trono', 'Sentado en el trono del Palacio Real, de noche.', 'trono', [1.6, 3.4, 2.1, 1, 48], 23),
    e('Al cambiar a Nico: la alfombra', 'Cavando de noche en la Casa de Campo.', 'hoyo', [-3.4, 5, 2.4, .7, 50], 5.5),
    e('Al cambiar a Nico: la estatua', 'Discutiendo con una estatua viviente en Sol.', 'estatua', [4, 1.6, 1.9, 1, 55], 13),
    e('Al cambiar a Nico: los patos', 'Batalla naval en el Retiro.', 'patos', [7, 15, 3.4, .4, 50], 13),
    e('Al cambiar a Vera: doble fila', 'Bate en mano, coche abollado y dueño con las manos arriba.', 'doblefila', [2.2, -3.6, 2.4, 1, 60], 13),
    e('Al cambiar a Vera: pesca', 'Lanzando granadas desde el embarcadero.', 'pesca', [2.6, -4.4, 2.6, 1.2, 58], 13),
    e('Al cambiar a Vera: en casa', 'Desmontando un motor en el salón.', 'casa-v', [1.8, 3.4, 2, .6, 50], 13),
  ],
  datos: [
    { titulo: 'Distancia entre los dos tras 30 segundos andando', mira: 'Sin ninguna misión en marcha.', codigo: `S.vera = true; for (const c of [...cars]) removeCar(c); const g = edgeBy('CAL', 'LUI'), q = edgePt(g, 5, 0); P.x = q.x; P.z = q.z; camYaw = Math.atan2(g.dx, g.dz); input.y = -1; for (let i = 0; i < 900; i++) { S.hp = 100; camYaw = Math.atan2(g.dx, g.dz); update(1 / 30); } input.y = 0; return mate.mesh ? Math.round(dist(mate, P)) + ' m: va detrás' : 'va solo';` },
    { titulo: 'Qué encuentras al cambiar 10 veces', mira: 'Situaciones distintas.', codigo: `S.vera = true; if (typeof montaVida === 'undefined') { const s = new Set(); for (let i = 0; i < 10; i++) { swapHero(); update(1 / 30); s.add('al lado'); } return s.size + ' (siempre al lado)'; } const s = []; for (let i = 0; i < 10; i++) { S.hero = i % 2; const v = eligeVida(S.hero); s.push(v.id); } return new Set(s).size + ': ' + s.join(', ');` },
    { titulo: 'En una misión de los dos', mira: 'Misión 4, contra Los Cangrejos.', codigo: `S.vera = true; S.mission = 3; startMission(); skipTalk(); for (let i = 0; i < 30; i++) update(1 / 30); return mate.mesh ? 'van juntos' : 'va solo';` },
  ],
  manual: [
    ['Navegador de misiones', 'Ábrelo y prueba una misión cualquiera; con el botón amarillo 🧪 vas al objetivo, la repites o sales. ' + URL_ + '#pruebas'],
    ['Ver una ocurrencia concreta', 'Nico en el trono. ' + URL_ + '#vida-trono'],
    ['Otra, de Vera', 'Pesca con granadas. ' + URL_ + '#vida-pesca'],
    ['Cambio de personaje', 'En tu partida, a partir de la misión 2, pulsa ⇄ varias veces. ¿Se hace largo el viaje por el plano?'],
    ['Tono', '¿Las ocurrencias son lo bastante pasadas de rosca, o quieres que vayan más lejos?'],
    ['Despedida', 'Acaba la misión 4 y mira cómo se marcha el otro. ' + URL_ + '#mision-4'],
  ],
};
