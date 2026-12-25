/* Peatones: semáforo propio, cruce por el paso de cebra y nadie que aparezca o desaparezca a la vista. */
const BASE = `P.ocio = null; avisa('vida', .01); CAP.limpia(); if (P.car) exitCar(true); if (P.inside) leave(); clearWanted(); S.wanted = 0; S.hp = 100; P.dead = P.stun = 0; const D = 1 / 20;
  const cruce = (id, h, seg) => { S.time = h; const n = NODES[id], e = n.adj.find(e => !e.ped && carriles(e, e.b === n ? 1 : -1)), d = e.b === n ? 1 : -1, q = edgePt(e, d > 0 ? e.len - n.cl - 14 : n.cl + 14, (e.hw + 3) * d); P.x = q.x; P.z = q.z; P.a = Math.atan2(n.x - q.x, n.z - q.z); cambia.camYaw(P.a); for (let i = 0; i < seg * 20; i++) { S.hp = 100; update(D); if (n.sem && i > 200 && n.sem.f === 'peatones' && n.sem.t > 3 && peds.some(p => p.vida && p.vida.cruza === n.sem)) break; } return { n, e, d }; };
  const paso = (id, h, seg) => { const { n, e, d } = cruce(id, h, seg), t = d > 0 ? e.len - n.cl - 11 : n.cl + 11, a = edgePt(e, t, d * (e.hw - 1)), b = edgePt(e, d > 0 ? e.len - n.cl : n.cl, -d * 1); CAP.pinta(a.x, 3, a.z, b.x, .8, b.z, 58); };
  const calle = (tipo, h) => { S.time = h; const e = ROADS.filter(q => q.tipo === tipo).sort((a, b) => b.len - a.len)[0], a = Math.atan2(e.dx, e.dz), q = edgePt(e, e.a.cl + 8, e.hw + 2.5); P.x = q.x; P.z = q.z; P.a = a; cambia.camYaw(a); FIG.l = []; FIG.nuevo = true; for (let i = 0; i < 100; i++) { S.hp = 100; update(D); } const m = edgePt(e, e.a.cl + 90, 2); CAP.pinta(q.x - e.dx * 5, 4, q.z - e.dz * 5, m.x, 1, m.z, 40); }; `;
const e = (titulo, mira, calidad, codigo) => ({ titulo, mira, calidad, compresion: .38, foco: [50, 50], codigo: BASE + codigo });
module.exports = {
  titulo: 'Peatones: respetan el semáforo y no desaparecen',
  resumen: ['Los peatones tienen su semáforo. Cuando alguien quiere cruzar, le toca un turno en el que paran todos los coches.', 'Van al paso de cebra, esperan en la acera y cruzan por él. El verde parpadea al final.', 'Nadie se borra ni aparece mientras lo tienes en pantalla. Medido en 45 segundos por la misma calle en calidad baja. En coche: antes desaparecían 10 y aparecían 11. A pie: aparecían 23. Ahora, ninguno.', 'La gente se ve hasta el doble de lejos, según la calidad.', 'La policía no reacciona si te saltas un rojo.'],
  escenas: [
    e('Cruzando en Sol', 'Coches parados y gente por el paso de cebra.', 'media', `paso('SOL', 12, 80);`),
    e('Cruzando en La Latina', 'Mira el semáforo pequeño de peatones.', 'media', `paso('LAT', 13, 80);`),
    e('Cruzando de noche en Plaza de España', 'La figura verde se ve encendida.', 'media', `paso('ESP', 21.5, 80);`),
    e('Gente al fondo de la calle', 'Con zoom, en calidad baja: antes la calle se quedaba vacía a unos 60 metros.', 'baja', `calle('calle', 13);`),
    e('Gente al fondo, en calidad mínima', 'Antes no se veía a nadie más allá de unos 45 metros.', 'minima', `calle('avenida', 13);`),
  ],
  datos: [],
  manual: [
    ['Quédate en un cruce de La Latina', 'La gente espera en la acera y cruza cuando se pone la figura verde. Como mucho espera unos 40 segundos.'],
    ['Conduce por la Gran Vía mirando la acera', 'Nadie se esfuma al acercarte.'], ['Aléjate de alguien andando hacia atrás', 'Se hace pequeño, pero sigue ahí hasta que está muy lejos o lo tapa un edificio.'], ['Ve a alguien entrar en un portal, un bar o el metro', 'Ahí sí se va: ha entrado.'],
  ],
};
