'use strict';
const URL_ = 'https://santihernandis.github.io/puerto-neon/';
const vacia = `CAP.limpia(); S.time = 23; P.mesh.visible = false; if (typeof LZ !== 'undefined') { LZ.ciego = LZ.ojo = 0; }`;
// calle y puntos a lo largo de ella: q(metros, lado)
const calle = (a, b) => `const g = edgeBy('${a}', '${b}'), A = Math.atan2(g.dx, g.dz), q = (t, s) => edgePt(g, t, s);`;
const foto = (o, h, d, y, fov) => `S.time = 23; camera.position.set(${o}.x, ${h}, ${o}.z); camera.lookAt(${d}.x, ${y}, ${d}.z); camera.updateMatrixWorld(); for (const w of cars) w.vis = undefined; for (let i = 0; i < 6; i++) { T += .03; updateGfx(scene, camera, S.time, T, P.x, P.z, false); } CAP.pinta(${o}.x, ${h}, ${o}.z, ${d}.x, ${y}, ${d}.z, ${fov || 60}); CAP.pinta(${o}.x, ${h}, ${o}.z, ${d}.x, ${y}, ${d}.z, ${fov || 60});`;
const pon = (tipo, t, s, giro, extra) => `const k = q(${t}, ${s}), c = spawnCar('${tipo}', k.x, k.z, A + ${giro}, '#8a97a8'); c.driver = 'npc'; P.x = k.x; P.z = k.z + 40; for (let i = 0; i < 4; i++) { c.v = 0; update(1 / 30); } c.x = k.x; c.z = k.z; ${extra || ''}`;
const quieto = `P.x = o.x; P.z = o.z; for (let i = 0; i < 4; i++) update(1 / 30); P.mesh.visible = false;`;
module.exports = {
  titulo: 'Luces de noche y deslumbramiento',
  resumen: ['Antes, farolas y faros eran manchas brillantes pegadas al suelo: no alumbraban paredes, gente ni coches. Ahora la luz es real y llega a todo.', 'Las farolas tenían el brazo deformado en las calles diagonales y el farolillo gris. Están rehechas, encendidas, y también hay en plazas y calles peatonales.', 'Los faros tienen haz con forma, se cortan en paredes y otros coches, y se ven de frente. Hay luz de freno y las sirenas tiñen la calle.', 'Los vehículos tienen suspensión: cabecean al frenar, acelerar y pisar baches. Hay badenes y socavones nuevos.', 'Un coche de frente que pisa un bache levanta el haz hasta tus ojos: destello, velo y unos dos segundos hasta que vuelves a ver bien.', 'Disparos, incendios y explosiones iluminan alrededor.', 'Arreglado de paso: en calidad baja, la acera tapaba a veces el asfalto.'],
  escenas: [
    { titulo: 'Farola en la acera', mira: 'Farolillo encendido y luz en la fachada, no solo en el suelo.', foco: [25, 55], codigo: `${vacia} ${calle('CAL', 'LUI')} const o = q(8, 1.6), d = q(30, -3); ${quieto} ${foto('o', 1.8, 'd', 2)}` },
    { titulo: 'Farola en una calle diagonal', mira: 'Antes el brazo era una placa ancha.', foco: [50, 35], codigo: `${vacia} const e = EDGES.filter(e => !e.ped && !e.quiet && Math.abs(Math.abs(e.dx) - .7) < .12 && e.len > 60)[0], L = (e.a.rb || 8) + 7 + (e.trees ? 24 : 30), o = edgePt(e, L - 7, 1), h = edgePt(e, L, e.hw + .2); ${quieto} ${foto('o', 1.9, 'h', 3.4, 60)}` },
    { titulo: 'Puerta del Sol de noche', mira: 'Antes la plaza no tenía farolas.', foco: [40, 55], codigo: `${vacia} const o = { x: 6, z: 8 }, d = { x: -14, z: -22 }; ${quieto} ${foto('o', 2.6, 'd', 1.6, 62)}` },
    { titulo: 'Tus faros', mira: 'El haz ilumina el asfalto y a quien está delante.', foco: [50, 50], codigo: `${vacia} ${calle('CAL', 'LUI')} ${pon('sedan', 14, 2, 0)} const o = q(5, -1), d = q(30, 1), n = q(25, 1.4); P.x = n.x; P.z = n.z; P.a = A + 2.6; P.mesh.position.set(n.x, 0, n.z); P.mesh.rotation.y = P.a; P.mesh.visible = true; ${foto('o', 3, 'd', .7)}` },
    { titulo: 'Coche de frente, en llano', mira: 'Se ven los faros y su reflejo, sin deslumbrar.', foco: [50, 50], codigo: `${vacia} ${calle('CAL', 'LUI')} ${pon('sedan', 48, -2, Math.PI)} const o = q(8, 1.6), d = q(48, -1); ${foto('o', 1.7, 'd', 1.2)}` },
    { titulo: 'El mismo coche al pisar un bache', mira: 'El morro sube 3° y el haz te da de lleno. En el juego se suma un velo que ocupa la pantalla.', foco: [50, 50], codigo: `${vacia} ${calle('CAL', 'LUI')} ${pon('sedan', 48, -2, Math.PI, 'c.sp = .055;')} const o = q(8, 1.6), d = q(48, -1); ${foto('o', 1.7, 'd', 1.2)}` },
    { titulo: 'Badén y socavón', mira: 'De día, para que se vean.', foco: [50, 60], codigo: `CAP.limpia(); S.time = 13; ${calle('CAL', 'LUI')} const b = typeof BACHES === 'undefined' ? null : BACHES.find(b => b.h === 1 && Math.abs((b.x - g.a.x) * g.dz - (b.z - g.a.z) * g.dx) < 1), t = b ? (b.x - g.a.x) * g.dx + (b.z - g.a.z) * g.dz : g.len / 2, o = q(t - 9, -1), d = q(t + 3, 0); ${quieto} S.time = 13; CAP.pinta(o.x, 2.6, o.z, d.x, 0, d.z, 60);` },
    { titulo: 'Calidad mínima', mira: 'La misma luz en el modo tostadora.', foco: [40, 55], calidad: 'minima', codigo: `${vacia} ${calle('CAL', 'LUI')} ${pon('sedan', 14, 2, 0)} const o = q(5, -1), d = q(30, 1); ${foto('o', 3, 'd', .7)}` },
  ],
  sonidos: [],
  datos: [
    { titulo: 'Farolas en la ciudad', mira: '', codigo: `return typeof lampSpots === 'undefined' ? 'solo en calles con coches' : lampSpots.length + ', también en plazas y calles peatonales';` },
    { titulo: 'Coche a 43 km/h que pisa un badén a 46 m de ti', mira: 'Cuánto se levanta el morro y cuánto te ciega (0 a 100).', codigo: `if (typeof BACHES === 'undefined') return 'ni se mueve ni deslumbra'; CAP.limpia(); Q().cars = Q().peds = 0; const k = BACHES.filter(b => b.h === 1).map(b => ({ b, e: nearestEdge(b.x, b.z) })).sort((x, y) => y.e.e.len - x.e.e.len)[0], e = k.e.e, t = k.e.t, d = edgePt(e, t - 46, e.hw * .4), s = edgePt(e, t + 22, -e.hw * .45), A = Math.atan2(e.dx, e.dz); P.x = d.x; P.z = d.z; const c = spawnCar('sedan', s.x, s.z, A + Math.PI); c.driver = 'npc'; let m = 0, z = 0; for (let i = 0; i < 95; i++) { c.v = 12; c.a = A + Math.PI; camYaw = P.a = A; camPitch = .12; S.time = 23; update(1 / 30); m = Math.max(m, c.sp * 57.3); z = Math.max(z, LZ.ciego); } return m.toFixed(1) + '° y ' + Math.round(z * 100);` },
  ],
  manual: [
    ['Que te deslumbren', 'De noche, espera en una calle larga con badenes a que venga un coche de frente. ¿Es demasiado, o quieres más?'],
    ['Demasiado destello', 'En Menú → Deslumbramiento puedes ponerlo en «suave». Recomendable si te molestan los destellos.'],
    ['Conducir de noche', '¿Los faros alumbran lo bastante lejos?'],
    ['Suspensión', 'Frena de golpe y pasa un badén rápido: el coche debe cabecear.'],
    ['Fluidez en tu móvil', 'Compara de día y de noche. ' + URL_],
  ],
};
