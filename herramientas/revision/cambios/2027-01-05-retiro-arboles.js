'use strict';
const f = (titulo, h, o, d, mira, calidad) => ({ titulo, mira, calidad, compresion: .4, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, 55);` });
module.exports = {
  titulo: 'El Retiro, parte 2: árboles y jardines',
  resumen: ['Hay seis especies con hojas que se mueven con el viento: castaños, plátanos, pinos, cedros, cipreses y árboles del amor en flor.', 'Los paseos son alamedas con setos. Son nuevos la rosaleda con arcos, el parterre con flores y la hierba alta.', 'Todo es diseño propio. El palacio de cristal y la estatua son los de antes: tocan en las siguientes partes.'],
  escenas: [f('El paseo central', 11, '344, 3, 64', '344, 3, 10', 'Copas, troncos, sombras y setos.'), f('La rosaleda', 11, '318, 2.2, 22', '331, 2, 36', 'Rosales en anillos y arcos cubiertos.'), f('El parterre', 11, '350, 2.6, 126', '362, 1.4, 160', 'Setos recortados y macizos de flores.'), f('El parque desde arriba', 11, '344, 55, 190', '344, 0, 70', 'Distribución de árboles y jardines.'), f('Al atardecer', 19.2, '344, 3, 64', '344, 3, 10', 'Luz cálida en las hojas.'), f('En calidad mínima', 11, '344, 3, 64', '344, 3, 10', 'Menos árboles y hojas más grandes.', 'minima')],
  datos: [],
  manual: [['Fluidez', 'Pasea por las alamedas en tu móvil. Exigen más que antes. ¿Va a tirones? ¿En qué calidad? https://santihernandis.github.io/puerto-neon/beta/'], ['La cámara entre las copas', '¿Te tapan la vista las hojas al andar?'], ['El color', '¿Ves el césped y las copas naturales, o demasiado verdes?']],
};
