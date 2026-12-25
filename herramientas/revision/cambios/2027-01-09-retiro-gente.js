'use strict';
// pone a quien juega junto al sitio y deja pasar un momento; en la versión anterior se ve el mismo lugar sin gente
const f = (titulo, h, sitio, o, d, mira, haz, calidad, fov) => ({ titulo, mira, calidad, compresion: .38, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; S.money = 99; P.car = null; P.y = 0; const hay = typeof PARQUE !== 'undefined'; const pasa = n => { for (let i = 0; i < n; i++) { camera.position.set(P.x, 3, P.z + 5); updatePeds(1 / 30); if (hay && P.ocio) updatePlayer(1 / 30); updateGfx(scene, camera, S.time, (window.tCap = (window.tCap || 50) + 1 / 30), P.x, P.z, false); } }; P.x = ${sitio[0]}; P.z = ${sitio[1]}; P.mesh.visible = false; if (hay) { pasa(1); for (const q of PUESTOS) for (const g of q.gente) g.espera = 0; pasa(45); ${haz || ''} } CAP.pinta(${o}, ${d}, ${fov || 45});` });
module.exports = {
  titulo: 'El Retiro, parte 6: gente y cosas que hacer',
  resumen: ['Se puede alquilar una barca y remar, y sentarse en los bancos.', 'Hay una banda en el templete, corredores y una merienda en la pradera. Se les puede hablar y se asustan.', 'La música la compone el propio juego: no es ninguna canción existente.'],
  escenas: [
    f('La banda del templete', 12, [328.5, 183], '327.6, 1.9, 185.4', '328.6, 1.1, 191.5', 'Acordeón, guitarra y flauta.'),
    f('Merienda en la pradera', 12, [328.5, 22], '328.7, 1.3, 18.6', '328.5, .4, 14.4', 'Mantel, cesta y tortilla.'),
    f('Remando', 12, [330, -37], '333.2, 1.3, -20', '330, .1, -24', 'Quien juega, en su barca.', 'alquila(); P.x = OCIO.x = OCIO.barca.x = 330; P.z = OCIO.z = OCIO.barca.z = -24; pasa(12);'),
    f('Sentarse en un banco', 12, [340.9, 27], '342.1, 1.3, 28.6', '339.9, .8, 27', 'Descansando, la salud sube poco a poco.', 'sentarse(BANCOS.find(b => b[0] === 339.9 && b[1] === 27)); pasa(40);'),
    f('La banda de noche', 21.8, [328.5, 183], '323, 2.2, 183', '328.5, 1.9, 190.5', 'Tocan hasta las once.'),
    f('En calidad mínima', 12, [328.5, 22], '331.4, 1.9, 18.9', '328.4, .4, 14.9', 'Menos gente, misma escena.', '', 'minima'),
  ],
  datos: [],
  manual: [['Remar', 'Pulsa el botón de acción en el embarcadero. ¿Se maneja bien con el dedo? https://santihernandis.github.io/puerto-neon/beta/'], ['La música', 'Acércate al templete y pide otra. Yo no puedo oírla: ¿suena agradable?'], ['Los bancos', 'Siéntate y levántate moviendo la palanca.']],
};
