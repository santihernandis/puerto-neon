'use strict';
const f = (titulo, h, o, d, mira, calidad) => ({ titulo, mira, calidad, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, 55); return CAP.foto();`.replace(' return CAP.foto();', '') });
module.exports = {
  titulo: 'El Retiro, parte 1: el estanque',
  resumen: ['El estanque está hundido de verdad, con agua que se mueve y refleja lo que tiene alrededor.', 'La columnata, sus gatas de bronce y de piedra y el embarcadero son diseño propio: no copian el monumento real.', 'Hay barcas con gente remando. Los árboles y las praderas son los de antes: tocan en la siguiente parte.'],
  escenas: [f('Desde la orilla, de día', 11, '322, 3.2, -20', '372, 5, -22', 'Reflejos, columnata, barandilla y barcas.'), f('Al atardecer', 19.2, '330, 1.9, -8', '374, 7, -26', 'El cielo y la piedra se reflejan en el agua.'), f('El embarcadero', 11, '316, 4, -30', '331, 0, -38', 'Se puede andar por la madera.'), f('Desde arriba', 11, '344, 26, 30', '350, 0, -25', 'Conjunto y proporciones.'), f('De noche', 23, '330, 3, -2', '372, 5, -26', 'La piedra tiene luz cálida.'), f('En calidad mínima', 11, '322, 3.2, -20', '372, 5, -22', 'Sin reflejo real: el agua lo calcula de forma sencilla.', 'minima')],
  datos: [],
  manual: [['Fluidez', 'Ve al estanque en tu móvil. Junto al agua exige más que el resto de la ciudad. Dime si va a tirones y en qué calidad. https://santihernandis.github.io/puerto-neon/beta/'], ['Paseo', 'Anda por el embarcadero, tírate al agua y sal por la escalinata.'], ['El color del agua', '¿La quieres más verde, más azul o más clara?'], ['Las gatas', '¿Te gusta que presidan el estanque?']],
};
