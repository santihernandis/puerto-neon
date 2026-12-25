/* Faros, ruedas, robo de coches y tirarse en marcha. */
const BASE = `P.ocio = null; avisa('vida', .01); CAP.limpia(); if (P.car) exitCar(true); if (P.inside) leave(); clearWanted(); S.wanted = 0; S.hp = 100; P.dead = P.stun = 0; for (const c of [...cars]) removeCar(c); const D = 1 / 30, e = ROADS.filter(q => q.tipo === 'avenida').sort((a, b) => b.len - a.len)[0], a = Math.atan2(e.dx, e.dz), o = laneAt(e, 1, e.len / 2, 0), s = Math.sin(a), k = Math.cos(a), L = (l, f) => ({ x: o.x + k * l + s * f, z: o.z - s * l + k * f }), pon = (l, f, ang, col) => { const q = L(l, f), c = spawnCar('sedan', q.x, q.z, a + (ang || 0), col || '#8d9296'); c.driver = 'npc'; c.mesh.position.set(q.x, 0, q.z); return c; }, mira = (l, f, h, tl, tf, th, fov) => { const p = L(l, f), t = L(tl, tf); CAP.pinta(p.x, h, p.z, t.x, th, t.z, fov); }; `;
const e = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'media', compresion: .4, foco: [50, 50], codigo: BASE + codigo });
const faros = coches => `S.time = 23; const l = L(9, -6); P.x = l.x; P.z = l.z; for (const [l_, f, g] of ${JSON.stringify(coches)}) pon(l_, f, g); for (let i = 0; i < 6; i++) { S.time = 23; update(.001); } mira(0, 3, 30, 0, 14, 0, 60);`;
const robo = t => `S.time = 12; const c = pon(0, 0, 0, '#c02a2a'), p = L(2.4, 0); P.x = p.x; P.z = p.z; update(D); subeA(c); for (let i = 0, t = -1; i < 200 && P.ocio; i++) { cambia.T(T + D); P.ocio(D); c.v = 0; moveCar(c, D); if (t < 0 && window.ASALTO && ASALTO.f === 'abre') t = 0; if (t >= 0) t += D; if (t > ${t}) break; } mira(3.4, 4.2, 2.4, .8, -.6, 1, 38);`;
module.exports = {
  titulo: 'Faros, ruedas, robo y saltar del coche',
  resumen: ['Los conos de luz tienen los bordes rectos, la sombra de otro coche es limpia y dos luces que se cruzan se suman.', 'Las ruedas delanteras giran más, sobre todo parado o despacio.', 'Al robar un coche agarras al conductor, le estampas la cabeza contra el claxon y lo sacas. Las lunas se aclaran mientras dura para que se vea.', 'Puedes salir en marcha: ruedas por el asfalto, te haces daño y tardas en levantarte. El coche sigue rodando.'],
  escenas: [
    e('Coches en fila de noche', 'Mira los bordes de la luz: antes iban a escalones.', faros([[0, 0, 0], [0, 9, 0], [0, 18, 0]])),
    e('Un coche cruzado', 'La luz del otro coche ya no sale a mordiscos.', faros([[0, 0, 0], [3, 8, 1.57]])),
    e('Ruedas giradas', 'Las delanteras con el volante a tope.', `S.time = 12; const c = pon(0, 0, 0, '#c02a2a'); P.x = o.x + 8; P.z = o.z; for (let i = 0; i < 30; i++) { c.st = -1; c.v = 0; moveCar(c, D); } mira(3.2, 6.5, 2.4, 0, 0, .6, 40);`),
    e('Cabezazo contra el claxon', 'Antes agarraba por encima del techo.', robo(1.05)),
    e('Sacándolo', 'Un momento después.', robo(1.9)),
    e('Tirarse en marcha', 'Antes no dejaba salir: pedía frenar.', `S.time = 12; const c = pon(0, -14, 0, '#c02a2a'); c.driver = null; P.x = c.x; P.z = c.z; enterCar(c); c.v = 18; exitCar(); for (let i = 0; i < 24; i++) { cambia.T(T + D); if (P.ocio && !P.ocio(D)) P.ocio = null; if (!P.car) moveCar(c, D); } const x = P.x, z = P.z; CAP.pinta(x + k * 6, 2.8, z - s * 6, x, .5, z, 48);`),
  ],
  datos: [],
  manual: [['Conduce de noche detrás de otro coche', 'La luz debe verse recta.'], ['Roba un coche con conductor', 'Debes ver el cabezazo y oír el claxon.'], ['Pulsa salir yendo rápido', 'Sales rodando y pierdes vida.']],
};
