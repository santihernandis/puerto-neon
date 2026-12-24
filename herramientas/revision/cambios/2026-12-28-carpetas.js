'use strict';
const foto = (h, o, d) => `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; CAP.pinta(${o}, ${d}, 60);`;
module.exports = {
  titulo: 'Reestructuración, pasos 0 y 1',
  resumen: ['Esta revisión es al revés que las demás: el antes y el después tienen que ser iguales. Si ves alguna diferencia, es un fallo.', 'Hay copia de seguridad (estable-1), una rama de trabajo y esta beta, con su propia partida.', 'El código está ordenado en carpetas por capas y las 16 pruebas viven en el proyecto.'],
  escenas: [['Puerta del Sol, mediodía', 12, '8, 6, 14', '-14, 3, -22'], ['Gran Vía al atardecer', 18.8, '-60, 40, 10', '0, 0, -90'], ['La ciudad desde arriba', 10, '0, 260, 200', '60, 0, 0'], ['De noche', 23, '120, 5, 30', '160, 3, 0']].map(([titulo, h, o, d]) => ({ titulo, mira: 'Debe ser idéntico.', foco: [50, 50], codigo: foto(h, o, d) })),
  datos: [],
  manual: [['Juega un rato en la beta', '¿Notas algo distinto o roto respecto al juego normal? https://santihernandis.github.io/puerto-neon/beta/'], ['Tu partida', 'La beta empieza de cero y no toca la tuya.']],
};
