'use strict';
const URL_ = 'https://santihernandis.github.io/puerto-neon/';
// antes no había nada bajo tierra: se enseña la boca de la calle, de donde no se pasaba
const boca = `CAP.limpia(); S.time = 13; const s = METRO.find(m => m.name === 'Sol'), a = s.a || 0, D = Math.sin(a), E = Math.cos(a); P.x = s.x + D * 9; P.z = s.z + E * 9; for (let i = 0; i < 20; i++) update(1 / 30); P.mesh.visible = false; CAP.pinta(s.x + D * 4.6 + E * 1.6, 2.7, s.z + E * 4.6 - D * 1.6, s.x, .5, s.z, 55);`;
const dentro = (est, x, z, cod, cam) => `if (typeof entraMetro === 'undefined') { ${boca} } else { CAP.limpia(); S.time = 13; dressPlayer(); if (P.inside) leave(); update(1 / 30); entraMetro(METRO.find(m => m.name === '${est}')); scene.add(METROI.g); P.x = MX + ${x}; P.z = ${z}; P.mx = undefined; P.a = Math.PI; ${cod} for (let i = 0; i < 30; i++) update(1 / 30); P.mesh.visible = true; camera.near = .1; const [a, b, c, d, e, f, g] = [${cam}]; CAP.pinta(MX + a, b, c, MX + d, e, f, g); camera.near = .5; leave(); update(1 / 30); }`;
const tren = (i, x, ab) => `TR[${i}].st = '${ab ? 'abierto' : 'entra'}'; TR[${i}].t = ${ab ? 9 : 3.4}; TR[${i}].x = ${x}; TR[${i}].ab = ${ab}; TR[${i}].g.visible = true;`;
const e = (titulo, mira, est, x, z, cod, cam) => ({ titulo, mira: mira + ' Antes: solo la boca de la calle y un menú.', foco: [50, 50], codigo: dentro(est, x, z, cod, cam) });
module.exports = {
  titulo: 'El metro por dentro',
  resumen: ['En las 12 bocas de metro ahora se baja andando: vestíbulo, tornos, escaleras (dos mecánicas), dos andenes, vías y túnel.', 'Los trenes llegan, abren puertas y te llevan de verdad a la siguiente estación. Dentro puedes elegir parada.', 'Cada estación tiene su color, su revestimiento y su mural. Línea, rótulos, anuncios y trenes son inventados.', 'Los viajeros esperan, suben, bajan y reaccionan como los de la calle. Hay un músico, una persona en información y, si te cuelas, puede tocarte revisor.', 'La policía baja a buscarte y los trenes arrollan a quien esté en la vía.', 'El viaje rápido de antes sigue en las máquinas de billetes.'],
  escenas: [
    { titulo: 'La boca en la calle', mira: 'Barandilla, peldaños y rótulo nuevos.', foco: [50, 60], codigo: boca },
    e('Vestíbulo', 'Tornos, máquinas, información y plano.', 'Sol', 0, 21, '', '6, 6.7, 23.6, -2, 5, 16, 62'),
    e('Escaleras', 'Una fija y dos mecánicas en marcha.', 'Ópera', 0, 8, '', '1.4, 6.3, 15.4, -.4, 2, 6, 62'),
    e('Andén de Sol', 'Mural, bancos, paneles y viajeros.', 'Sol', 9, 2, '', '16, 2.3, 3, 0, 1.4, -3, 62'),
    e('Andén de Atocha', 'La misma línea, otra estación: ladrillo y palmeras.', 'Atocha', -9, 2, '', '-17, 2.3, 2.8, 0, 1.4, -4, 62'),
    e('Andén de Lavapiés', 'Azulejo y ropa tendida.', 'Lavapiés', 9, 2, '', '9, 2.6, 3.6, -2, 1.5, -11, 62'),
    e('Llega el tren', 'Entrando desde el túnel.', 'Gran Vía', 6, 2, tren(1, 14, 0), '-14, 2.1, 2.6, 6, 1.2, -5, 62'),
    e('Puertas abiertas', 'Tres coches con interior completo.', 'Retiro', 3, 1.4, tren(0, 0, 1), '3.4, 1.9, 3.5, -3, 1.1, -1.6, 62'),
    e('Dentro del tren', 'Asientos, barras, asideros y plano de la línea.', 'Colón', 3, -1.6, tren(0, 0, 1), '6.2, 1.9, -1.5, -8, 1.1, -1.7, 66'),
  ],
  sonidos: [],
  datos: [
    { titulo: 'Estaciones a las que se puede bajar andando', mira: '', codigo: `return typeof PARADAS === 'undefined' ? '0 de 12' : PARADAS.filter(p => METRO.some(m => m.name === p[0])).length + ' de 12';` },
    { titulo: 'Un viaje de Sol a Gran Vía', mira: 'Desde que el tren cierra puertas hasta que las abre.', codigo: `if (typeof entraMetro === 'undefined') return 'un menú y apareces allí'; entraMetro(METRO[0]); P.x = MX; P.z = -1.6; TR[0].st = 'abierto'; TR[0].t = .1; TR[0].x = 0; TR[0].ab = 1; TR[0].g.visible = true; P.mx = undefined; let n = 0; do { update(1 / 30); n++; } while (n < 2000 && !(METROI.st.name === 'Gran Vía' && TR[0].st === 'abierto')); const s = METROI.st.name; leave(); update(1 / 30); return Math.round(n / 30) + ' s, hasta ' + s;` },
  ],
  manual: [
    ['Bajar al metro', 'Empieza en la puerta de Sol. Paga o salta el torno, baja y coge un tren. ' + URL_ + '#metro-1'],
    ['Otra estación', 'Atocha: compara color, pared y mural. ' + URL_ + '#metro-7'],
    ['Viaje', '¿Se hace largo ir de una estación a la siguiente (unos 25 segundos)?'],
    ['Sonido', 'Megafonía, puertas, traqueteo y músico. Yo no he podido escucharlos.'],
    ['Fluidez en tu móvil', 'Compara el andén con la calle.'],
    ['Colarte', 'Salta el torno con CORRER + SALTAR y mira qué pasa.'],
  ],
};
