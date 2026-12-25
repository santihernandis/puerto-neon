/* Semáforos: el mismo cruce, con el mismo número de coches y después del mismo tiempo, en las dos versiones. */
const BASE = `P.ocio = null; avisa('vida', .01); CAP.limpia(); if (P.car) exitCar(true); if (P.inside) leave(); clearWanted(); S.wanted = 0; S.hp = 100; P.dead = P.stun = 0; const D = 1 / 20;
  const sitio = (id, j, h) => { S.time = h; const n = NODES[id], l = n.adj.filter(e => !e.ped && !e.quiet && carriles(e, e.b === n ? 1 : -1)), e = l[j % l.length], dir = e.b === n ? 1 : -1, t = dir > 0 ? e.len - n.cl - 12 : n.cl + 12, q = edgePt(e, t, dir * (e.hw + 2)); P.x = q.x; P.z = q.z; return { n, e, dir }; };
  const atasco = (id, j, seg) => { const s = sitio(id, j, 12); for (const c of [...cars]) if (!c.aparcado) removeCar(c); ENTORNO.x = 1e9; for (let i = 0; i < 60; i++) spawnTraffic(); for (let i = 0; i < seg * 20; i++) { cambia.T(T + D); S.hp = 100; for (const c of [...cars]) { if (!cars.includes(c)) continue; if (c.ai) trafficAI(c, D); if (cars.includes(c)) moveCar(c, D); } renuevaTrafico(D); avisa('vida', D); } return s; };
  const alto = (s, d, y) => CAP.pinta(s.n.x - s.e.dx * s.dir * d, y, s.n.z - s.e.dz * s.dir * d, s.n.x, 0, s.n.z, 58);
  const poste = (id, j, h) => { const s = sitio(id, j, h), t = s.dir > 0 ? s.e.len - s.n.cl - 3.4 : s.n.cl + 3.4, p = edgePt(s.e, t - s.dir * 8, s.dir * (s.e.hw - 1.8)), m = edgePt(s.e, t, s.dir * (s.e.hw + .7)); P.x = p.x; P.z = p.z; if (s.n.sem) { const k = s.n.sem; k.i = k.brazos.findIndex(b => b.e === s.e); k.f = 'verde'; k.t = 0; k.u = T; avisa('vida', .2); } CAP.pinta(p.x, 2, p.z, m.x, 2.9, m.z, 52); }; `;
const e = (titulo, mira, calidad, codigo) => ({ titulo, mira, calidad, compresion: .38, foco: [50, 50], codigo: BASE + codigo });
module.exports = {
  titulo: 'Semáforos: el tráfico ya no se bloquea',
  resumen: ['Hay semáforos en 27 cruces, con verde, ámbar y rojo. Cada calle tiene su turno: se alarga si hay cola y se acorta si no viene nadie.', 'El verde no cambia de calle hasta que el cruce queda vacío.', 'Nadie entra en un cruce si la calle de salida está llena; si no cabe, elige otra salida.', 'Los conductores eligen el giro según su carril y no se meten en calles sin salida.', 'Medido con 56 coches durante 3 minutos, coches parados más de 25 segundos al final: La Latina, de 39 a 9; calle Mayor, de 24 a 2; Plaza de España, de 14 a 0.', 'Las glorietas siguen sin semáforos: manda quien ya está dentro.'],
  escenas: [
    e('La Latina, tras 90 segundos de tráfico', 'Mismo cruce y mismo número de coches al empezar. Mira las colas.', 'baja', `alto(atasco('LAT', 0, 90), 34, 24);`),
    e('Calle Mayor, tras 90 segundos de tráfico', 'Igual, en otro cruce.', 'baja', `alto(atasco('VIL', 0, 90), 34, 24);`),
    e('Semáforo en la Gran Vía', 'En las calles anchas hay otra caja sobre la calzada.', 'media', `poste('SBG', 0, 12);`),
    e('Semáforo en La Latina', 'En las estrechas, solo el poste, detrás del paso de peatones.', 'media', `poste('LAT', 0, 12);`),
    e('De noche', 'Brilla solo la luz encendida.', 'media', `poste('ESP', 1, 22);`),
  ],
  datos: [],
  manual: [
    ['Conduce por la Gran Vía', 'Los coches paran en rojo y arrancan en verde.'], ['Espera un par de minutos en un cruce de La Latina', 'Las colas avanzan en cada verde. Tras un minuto no debe quedar todo parado.'],
    ['Sáltate un rojo', 'Puedes hacerlo: la policía no te multa por eso. Los demás intentan frenar.'],
  ],
};
