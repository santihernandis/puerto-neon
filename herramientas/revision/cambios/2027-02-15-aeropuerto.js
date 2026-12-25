/* Tres helicópteros y el aeropuerto. */
const BASE = `P.ocio = null; avisa('vida', .01); CAP.limpia(); if (P.car) exitCar(true); if (P.inside) leave(); clearWanted(); S.time = 11; P.mesh.visible = false;
const aviones = () => { if (window.REACTORES) for (const [t, x, z, a, col] of REACTORES) if (t === "reactor") spawnCar(t, x, z, a, col); };
const mira = (px, py, pz, tx, ty, tz, f) => { P.x = tx; P.z = tz; for (const c of cars) moveCar(c, .001); CAP.pinta(px, py, pz, tx, ty, tz, f); };`;
const heli = tipo => `for (const c of [...cars]) removeCar(c); const e = ROADS.filter(q => q.tipo === 'avenida').sort((a, b) => b.len - a.len)[0], o = laneAt(e, 1, e.len / 2, 0), a = Math.atan2(e.dx, e.dz), t = window.HELICOPTEROS || window.giraRotores ? '${tipo}' : '${tipo === 'helicarga' ? 'helimil' : tipo}', c = spawnCar(t, o.x, o.z, a); c.y = 7; const s = Math.sin(a), k = Math.cos(a), d = ${tipo === 'helicarga' ? 15 : 12}; mira(o.x + (k * .8 + s * .7) * d, c.y + 5, o.z + (-s * .8 + k * .7) * d, o.x, c.y + 1.8, o.z, 45);`;
const e_ = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'media', compresion: .4, foco: [50, 50], codigo: BASE + codigo });
module.exports = {
  titulo: 'Helicópteros y aeropuerto',
  resumen: ['Tres helicópteros distintos: el Libélula (ligero), el Avispón (de ataque) y el Percherón (de carga, con dos rotores, en la base militar).', 'Al oeste hay ahora el Aeropuerto de Villaviento: pista larga, torre, diez puertas con pasarela, reactores que se pueden pilotar y una terminal por la que se anda.', 'El antiguo aeródromo se queda como campo de acrobacias.'],
  escenas: [
    e_('Helicóptero ligero', 'Carrocería por secciones, rotor de tres palas.', heli('heli')),
    e_('Helicóptero de ataque', 'Antes era el mismo modelo que el ligero.', heli('helimil')),
    e_('Helicóptero de carga', 'Nuevo: antes no existía.', heli('helicarga')),
    e_('El aeropuerto', 'Antes allí solo había mar.', `aviones(); mira(-1140, 42, -300, -1290, 4, -185, 55);`),
    e_('Un avión en su puerta', 'Se puede subir y despegar.', `aviones(); mira(-1352, 9, -262, -1388, 4.5, -228, 55);`),
    e_('Dentro de la terminal', 'Facturación, asientos, paneles y café.', `aviones(); mira(-1250, 3.6, -172.5, -1150, 3.4, -171, 65);`),
  ],
  datos: [],
  manual: [['Ve al aeropuerto (menú de pruebas)', 'Entra en la terminal por una puerta.'], ['Sube a un reactor en la plataforma', 'Rueda hasta la pista, acelera y sube.'], ['Coge el helicóptero de la base militar', 'El grande, con dos rotores.']],
};
