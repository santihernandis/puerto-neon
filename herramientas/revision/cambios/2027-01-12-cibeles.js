'use strict';
const f = (titulo, h, o, d, mira, fov, calidad) => ({ titulo, mira, calidad, compresion: .42, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; P.car = null; P.x = 190; P.z = -90; for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, ${fov || 55});` });
module.exports = {
  titulo: 'Monumentos, parte 1: plaza de la Cibeles',
  resumen: ['Palacio nuevo de piedra clara, con torres de pizarra y un sol dorado, y fuente nueva con una señora en un carro tirado por dos leonas.', 'Son diseños propios inspirados en la plaza: no copian los edificios ni las esculturas reales.', 'Los choques, las puertas y el tráfico son los mismos.'],
  escenas: [
    f('La plaza', 11, '196, 3, -84', '216, 7, -58', 'Palacio y fuente juntos.', 60),
    f('La fuente de cerca', 11, '214, 3.4, -80', '205, 2.9, -70', 'Chorros, pilón y esculturas.', 40),
    f('La fachada', 11, '236, 6, -88', '243, 17, -42', 'Puertas, balcones, garitas y torre.'),
    f('Al atardecer', 18.8, '205, 9, -98', '232, 14, -48', 'Desde lo alto.'),
    f('De noche', 22.5, '196, 3, -84', '216, 7, -58', 'Ventanas encendidas y piedra iluminada.', 60),
    f('En calidad mínima', 11, '196, 3, -84', '216, 7, -58', 'Menos detalle, misma silueta.', 60, 'minima'),
  ],
  datos: [],
  manual: [['La plaza en marcha', 'Da una vuelta a la glorieta y párate junto a la fuente: https://santihernandis.github.io/puerto-neon/beta/ ¿Va fluido?'], ['El estilo', 'Es una versión inventada, no una réplica. ¿Te recuerda a la plaza lo suficiente o la quieres más fiel?']],
};
