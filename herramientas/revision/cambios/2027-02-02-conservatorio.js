/* Real Conservatorio: el edificio, el aula 102 y la sala Tomás Luis de Victoria. */
const e = (titulo, mira, calidad, codigo) => ({ titulo, mira, calidad, compresion: .4, foco: [50, 50], codigo });
const CALLE = (h, x, y, z, a, b, c, fov) => `CAP.limpia(); if (P.car) exitCar(true); if (P.inside) leave(); clearWanted(); P.x = 128; P.z = 152; paused = false; S.time = ${h}; update(1 / 30); paused = true; S.time = ${h}; P.mesh.visible = false; camera.fov = ${fov}; camera.updateProjectionMatrix(); camera.position.set(${x}, ${y}, ${z}); camera.lookAt(${a}, ${b}, ${c}); if (typeof alzaVista !== 'undefined') alzaVista(camera); for (let k = 0; k < 3; k++) updateGfx(scene, camera, ${h}, 2 + k, 128, 152, false); renderer.render(scene, camera);`;
// en la versión de antes no hay conservatorio: se ve el mismo sitio desde la calle
const DENTRO = (n, x, y, z, a, b, c, pulso) => `if (typeof CO === 'undefined') { ${CALLE(12, 126, 9, 146, 142, 8, 170, 75)} } else { CAP.limpia(); if (P.car) exitCar(true); if (P.inside) leave(); clearWanted(); S.time = 12; enter(place('conservatorio')); for (const q of CO.plantas) scene.add(q.g); aPlanta(${n}); const o = P.inside.ox, pz = ${n} === 2 ? CO.po : CO.pc; P.x = o + ${n === 2 ? -12 : -6}; P.z = ${n === 2 ? 11 : -7}; for (let k = 0; k < 20; k++) { pz.t = ${pulso} * pz.s - .6 + k * .03; paused = false; update(.03); } paused = true; P.mesh.visible = false; camera.fov = 60; camera.updateProjectionMatrix(); camera.position.set(o + ${x}, ${y}, ${z}); camera.lookAt(o + ${a}, ${b}, ${c}); renderer.render(scene, camera); }`;
module.exports = {
  titulo: 'Real Conservatorio Superior de Música',
  resumen: ['Edificio nuevo en la Calle del Doctor Mata, 2, peatonal, junto a la glorieta de Atocha.', 'Primera planta: aula 102, clase de trombón, en la esquina oeste.', 'Tercera planta: sala Tomás Luis de Victoria, donde ensaya la orquesta.', 'La fachada, los interiores y la música son de diseño propio.'],
  escenas: [
    e('La fachada', 'Antes había tres casas corrientes. La barandilla del balcón es un pentagrama.', 'media', CALLE(12, 126, 9, 146, 142, 8, 170, 75)),
    e('La fachada de noche', 'Se encienden las ventanas y las farolas.', 'media', CALLE(21.5, 126, 9, 146, 142, 8, 170, 75)),
    e('Desde la Calle de Atocha', 'Queda alineado con la acera; a su lado se abre la Calle del Doctor Mata.', 'media', CALLE(12, 150, 5, 142, 138, 8, 166, 70)),
    e('Aula 102: trombón', 'Antes, la calle; ahora, la clase. Mira las manos y las varas.', 'alta', DENTRO(1, 2.6, 1.7, 1.9, 2.4, 1.2, 5, 9)),
    e('Sala Tomás Luis de Victoria', 'La orquesta en gradas, con la batuta al frente.', 'media', DENTRO(2, 0, 3.2, 8.4, 0, 1.2, -3, 45)),
    e('Las cuerdas', 'Cada mano está en su instrumento y los arcos van a la vez.', 'alta', DENTRO(2, -1.5, 1.7, 3, -3.4, 1.1, 1.2, 34)),
    e('Viento madera y metal', 'Flautas, clarinetes, fagotes, trompas, trompetas, trombones, tuba y timbales.', 'media', DENTRO(2, 1.5, 2.4, -1.8, 1, 1.6, -6, 45)),
  ],
  datos: [{ titulo: 'Personas en la orquesta', mira: 'Cuántas hay en esta calidad.', calidad: 'minima', codigo: "if (typeof CO === 'undefined') return 'ninguna'; enter(place('conservatorio')); aPlanta(2); return CO.orquesta.gente.length + ' personas';" }],
  manual: [['Acércate a pie a la esquina oeste del edificio, de día', 'Se oye la clase de trombón a lo lejos'], ['Entra y ve al ascensor del fondo', 'Salen dos botones: aula 102 y orquesta'], ['Quédate en el aula 102', 'Las varas se mueven con cada nota y, al acabar, el profesor comenta algo'], ['Sube a la tercera planta', 'La orquesta toca una pieza de unos 40 segundos, para y vuelve a empezar'], ['Dispara dentro de la sala', 'La música se corta y te echan la bronca']],
};
