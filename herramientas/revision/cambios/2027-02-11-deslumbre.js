/* Menos coches y deslumbre sutil: mismas calles, misma hora, las dos versiones. */
const BASE = `P.ocio = null; avisa('vida', .01); CAP.limpia(); if (P.car) exitCar(true); if (P.inside) leave(); clearWanted(); S.wanted = 0; S.hp = 100; P.dead = P.stun = 0; const D = 1 / 20;
  const calle = (tipo, h, alto) => { S.time = h; for (const c of [...cars]) if (!c.aparcado) removeCar(c); const e = ROADS.filter(q => q.tipo === tipo).sort((a, b) => b.len - a.len)[0], a = Math.atan2(e.dx, e.dz), q = edgePt(e, e.a.cl + 12, e.hw + 2), n = window.trafico ? trafico() : Q().cars; P.x = q.x; P.z = q.z; P.a = a; cambia.camYaw(a); for (let i = 0; i < n; i++) spawnTraffic(false); for (let i = 0; i < 240; i++) { S.hp = 100; S.time = h; update(D); } const o = edgePt(e, e.a.cl + 10, 0), m = edgePt(e, e.a.cl + 80, 0); CAP.pinta(o.x, alto, o.z, m.x, 1, m.z, 55); };
  const cara = cab => { S.time = 23; for (const c of [...cars]) if (!c.aparcado) removeCar(c); const e = ROADS.filter(q => q.tipo === 'avenida').sort((a, b) => b.len - a.len)[0], a = Math.atan2(e.dx, e.dz), q = laneAt(e, 1, e.len / 2 + 34, 0), c = spawnCar('sedan', q.x, q.z, a + Math.PI, '#8d9296'), p = laneAt(e, 1, e.len / 2, 0); c.driver = 'npc'; c.mesh.position.set(c.x, 0, c.z); c.mesh.rotation.x = cab; P.x = p.x + e.dz * 6; P.z = p.z - e.dx * 6; for (let i = 0; i < 6; i++) { cambia.T(T + 1 / 30); CAP.pinta(p.x, 1.7, p.z, c.x, .8, c.z, 50); } }; `;
const e = (titulo, mira, calidad, codigo) => ({ titulo, mira, calidad, compresion: .38, foco: [50, 50], codigo: BASE + codigo });
module.exports = {
  titulo: 'Menos coches y deslumbre sutil',
  resumen: ['Circulan más o menos la mitad de coches, y de noche aún menos. Los aparcados no cambian.', 'Conduciendo de noche por el Paseo del Prado se ven unos 10 coches en marcha; antes, unos 30.', 'Los faros lejanos ya no brillan a tope todos a la vez. El velo blanco medio en ese recorrido baja de 0,22 a 0,02, de un máximo de 1.', 'Un coche que pilla un bache de frente todavía deslumbra un instante, bastante menos que antes.', 'Con muchos faros de cara, cada uno pesa menos.'],
  escenas: [
    e('Paseo del Prado de noche', 'Cuenta los coches y mira los faros del fondo.', 'media', `calle('paseo', 23, 3.4);`),
    e('Gran Vía de noche', 'Igual, en otra calle.', 'media', `calle('granvia', 23, 3.4);`),
    e('Gran Vía de día', 'Tráfico normal, sin fila continua.', 'media', `calle('granvia', 13, 5);`),
    e('Un coche de frente', 'El faro se ve encendido, sin comerse la pantalla.', 'media', `cara(0);`),
    e('El mismo coche en un bache', 'El destello crece un instante. La foto no recoge el velo blanco, que también es mucho menor.', 'media', `cara(-.07);`),
  ],
  datos: [],
  manual: [['Conduce de noche por el Paseo del Prado', 'Debes ver bien la calle todo el rato.'], ['Mira de frente a un coche que pasa por un bache', 'Destella un momento y se pasa enseguida.'], ['Conduce de día por la Gran Vía', 'Dime si ahora hay pocos coches, muchos o así está bien.']],
};
