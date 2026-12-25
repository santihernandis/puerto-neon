'use strict';
const f = (titulo, h, o, d, mira, calidad) => ({ titulo, mira, calidad, compresion: .42, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, 55);` });
module.exports = {
  titulo: 'El Retiro, parte 3: palacio de cristal y laguna',
  resumen: ['El invernadero es nuevo: bóvedas de cristal, cúpula, columnas de hierro y zócalo de ladrillo con azulejos. Se puede cruzar de puerta a puerta.', 'Delante hay una laguna con surtidor, cipreses de color cobre dentro del agua y cisnes. Te puedes bañar.', 'El edificio es diseño propio: recuerda a los invernaderos de hierro y cristal, pero no reproduce el real.'],
  escenas: [f('El palacio desde la laguna', 11, '345, 2.6, 119', '343.6, 5, 84', 'Silueta, surtidor y reflejo en el agua.'), f('De cerca', 11, '357, 3, 99', '343, 4, 84', 'Hierro, cristal y azulejos.'), f('Por dentro', 11, '344, 2, 88', '344, 4, 72', 'Suelo, plantas y vistas al parque.'), f('Desde arriba', 11, '344, 24, 136', '344, 2, 96', 'Conjunto y proporciones.'), f('De noche', 23, '345, 2.6, 119', '343.6, 5, 84', 'El palacio se ilumina y se refleja.'), f('En calidad mínima', 11, '345, 2.6, 119', '343.6, 5, 84', 'Menos nervios y menos gotas.', 'minima')],
  datos: [],
  manual: [['Los cisnes', 'Acércate a uno: acelera y bufa. https://santihernandis.github.io/puerto-neon/beta/'], ['El surtidor', '¿Demasiado alto o denso? Se ajusta fácil.'], ['Los cipreses cobrizos', '¿Te gustan otoñales o los prefieres verdes?']],
};
