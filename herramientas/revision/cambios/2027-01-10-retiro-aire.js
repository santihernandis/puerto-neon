'use strict';
const f = (titulo, h, o, d, mira, calidad, fov) => ({ titulo, mira, calidad, compresion: .42, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; P.car = null; P.x = 300; P.z = 60; for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, ${fov || 55});` });
module.exports = {
  titulo: 'El Retiro, parte 7: luz, viento y sonido',
  resumen: ['Rayos de sol entre las copas, más visibles con el sol bajo y mirando hacia él.', 'El viento va por rachas y caen hojas y pétalos. De noche hay luciérnagas.', 'Se oyen pájaros, fuentes, orilla, brisa y grillos según dónde estés y la hora. Todo lo genera el juego, sin grabaciones.'],
  escenas: [
    f('Atardecer junto al palacio', 18.4, '372, 1.7, 95', '362, 2.4, 101', 'Rayos entre los troncos.'),
    f('Atardecer en la pradera', 18.4, '376, 1.7, 40', '366, 2.8, 46', 'Rayos y hojas que caen.'),
    f('Por la mañana', 8.6, '313, 1.7, 20', '322, 3, 28', 'El efecto es más suave.'),
    f('La laguna de noche', 22.5, '350, 1.7, 99', '338, 1.2, 112', 'Alguna luciérnaga alrededor: son pequeñas.'),
    f('En calidad mínima', 11, '344, 1.7, 54', '340, 2.6, 20', 'Sin rayos y con pocas hojas, para no perder fluidez.', 'minima'),
  ],
  datos: [],
  manual: [['El sonido del parque', 'Pasea junto a una fuente, el estanque y la pradera, de día y de noche. Yo no puedo oírlo: ¿relaja o molesta? https://santihernandis.github.io/puerto-neon/beta/'], ['Los rayos', '¿Te gustan así o los quieres más marcados?'], ['El viento', 'Mira las copas un minuto: hay momentos de calma y rachas.']],
};
