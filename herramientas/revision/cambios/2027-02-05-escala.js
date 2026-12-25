/* La ciudad a escala: plano más grande, calles con sección propia, aparcamiento y gentío. */
const e = (titulo, mira, calidad, codigo) => ({ titulo, mira, calidad, compresion: .4, foco: [50, 60], codigo });
// a pie de calle con su gente y su tráfico, en el mismo punto de las dos versiones
const CALLE = (k, f, lado, hora, giro = 0, atras = 7, alto = 3.2, fov = 62) => `CAP.limpia(); if (P.car) exitCar(true); if (P.inside) leave(); clearWanted(); S.time = ${hora}; for (const c of [...cars]) if (!c.keep) removeCar(c); for (const q of peds) scene.remove(q.mesh); peds.length = 0; { const q = curbAt('${k}', ${f}, ${lado}); P.x = q.x; P.z = q.z; P.y = 0; P.a = q.along + ${giro}; P.mesh.visible = true; } if (typeof FIG !== 'undefined') { FIG.l = []; FIG.nuevo = true; } for (let i = 0; i < Q().cars; i++) spawnTraffic(false); for (let i = 0; i < gentio(); i++) spawnPed(false); for (let i = 0; i < 36; i++) { S.hp = 100; update(1 / 20); } { const a = P.a, s = Math.sin(a), c = Math.cos(a); CAP.pinta(P.x - s * ${atras}, ${alto}, P.z - c * ${atras}, P.x + s * 12, 1.7, P.z + c * 12, ${fov}); }`;
// desde lo alto, sobre un cruce
const ALTO = (n, dx, y, dz, tx, ty, tz, hora, fov = 60) => `CAP.limpia(); P.mesh.visible = false; S.time = ${hora}; { const n = NODES['${n}'], k = typeof ESC === 'undefined' ? 1 : ESC; P.x = n.x; P.z = n.z; P.y = 0; for (let i = 0; i < 3; i++) update(1 / 30); CAP.pinta(n.x + ${dx} * k, ${y} * k, n.z + ${dz} * k, n.x + ${tx} * k, ${ty} * k, n.z + ${tz} * k, ${fov}); }`;
// las torres, desde el eje de la Castellana
const TORRES = `CAP.limpia(); P.mesh.visible = false; S.time = 17; { const e = edgeBy('COL', 'CAST'), q = edgePt(e, e.len * .45, 5), t = solids.filter(s => (s.h || 0) > 80).sort((a, b) => b.h - a.h)[0]; P.x = q.x; P.z = q.z; P.y = 0; for (let i = 0; i < 3; i++) update(1 / 30); CAP.pinta(q.x, 2.2, q.z, (t.x0 + t.x1) / 2, t.h * .42, (t.z0 + t.z1) / 2, 78); }`;
module.exports = {
  titulo: 'La ciudad crece: escala, aceras, carriles y aparcamiento',
  resumen: ['El plano es un 50 % más grande a lo largo y a lo ancho. El Retiro conserva su tamaño y gana una arboleda alrededor.', 'La gente mide ahora entre 1,80 y 1,94 m (antes pasaba de 2 m) y los edificios han crecido. Las cuatro torres miden de 197 a 245 m.', 'Cada calle tiene su sección: paseos con mediana y árboles, avenidas de dos carriles por sentido, calles de uno y 14 tramos de sentido único.', 'Las aceras pasan de 3,1 m a entre 4,8 y 8,4 m.', '1.490 coches aparcados en fila. Se pueden robar, golpear o volar, y la plaza queda vacía.', 'Hay más de cien personas alrededor a mediodía en calidad media. Las lejanas son cuerpos sencillos que se vuelven vecinos completos al acercarte.'],
  escenas: [
    e('Paseo del Prado', 'Aparcamiento, dos carriles por sentido, mediana con árboles y las torres al fondo.', 'media', CALLE('CIB NEP', .4, -1, 13, Math.PI)),
    e('Una calle normal: Hortaleza', 'Ahora es de sentido único, con coches a los dos lados y acera ancha.', 'media', CALLE('LON ALO', .5, 1, 12)),
    e('Alcalá, junto al banco', 'Gente en las dos aceras.', 'media', CALLE('GAL CIB', .5, 1, 13)),
    e('Fuencarral', 'La misma esquina y el mismo punto.', 'media', CALLE('TRI QUE', .5, 1, 13)),
    e('Las cuatro torres', 'Desde la Castellana.', 'media', TORRES),
    e('La Puerta del Sol desde arriba', 'La plaza es más grande y la gente, más pequeña.', 'media', ALTO('SOL', 14, 30, 46, 0, 0, -14, 12)),
    e('La arboleda del Retiro', 'Lo que el plano ha ganado alrededor del parque.', 'media', ALTO('JER', -8, 26, 20, 60, 0, 20, 11)),
    e('En calidad mínima', 'También hay aparcados y más gente.', 'minima', CALLE('TIR LAV', .5, 1, 13)),
  ],
  datos: [
    { titulo: 'Estatura de una persona', mira: 'De los pies a la coronilla.', calidad: 'media', codigo: `const m = makePerson('#888888', '#444444'), q = new THREE.Box3(); m.updateMatrixWorld(true); q.setFromObject(m); return (q.max.y - q.min.y).toFixed(2) + ' m';` },
    { titulo: 'Torre más alta', mira: 'La mayor de las cuatro.', calidad: 'media', codigo: `return Math.round(Math.max(...solids.map(s => s.h || 0))) + ' m'` },
    { titulo: 'Coches aparcados en la calle', mira: 'En toda la ciudad.', calidad: 'media', codigo: `return (typeof APARCA === 'undefined' ? 0 : APARCA.plazas.length) + ' coches'` },
  ],
  manual: [['Acércate a un coche aparcado y súbete', 'Se conduce como cualquier otro y su plaza queda vacía.'], ['Conduce por Hortaleza o por el Pez', 'Todos van en el mismo sentido y las flechas del suelo lo indican.'], ['Camina por Alcalá a mediodía', 'La gente cabe en la acera; al acercarte, los de lejos pasan a tener cara y a reaccionar.'], ['Dispara al aire en una calle llena', 'También echan a correr los que están lejos.'], ['Cruza la ciudad en coche', 'Se tarda más que antes. Dime si te parece demasiado.'], ['Carga tu partida', 'Conservas todo, pero empiezas en casa porque las calles han cambiado de sitio.']],
};
