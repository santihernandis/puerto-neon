'use strict';
const f = (titulo, h, o, d, mira, fov, calidad) => ({ titulo, mira, calidad, compresion: .42, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; P.car = null; P.x = 270; P.z = -110; for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, ${fov || 48});` });
module.exports = {
  titulo: 'Monumentos, parte 2: Puerta de Alcalá',
  resumen: ['Puerta nueva de tres arcos, con columnas, dovelas, guirnaldas, ático y jarrones, y jardín en la glorieta.', 'Es un diseño propio inspirado en la puerta: el emblema, los relieves y los remates son inventados.', 'Arriba hay un nido con dos cigüeñas. Los huecos y los choques son los mismos.', 'Corrección: la plaza de la Cibeles costaba más de lo que dije (13-15 % por fotograma, no 2-4 %). Tras aligerarla cuesta entre un 5 y un 10 % en alta, media y baja, y un 18 % en mínima.'],
  escenas: [
    f('La puerta', 11, '283, 3, -118', '290, 5.5, -95', 'Vista desde la calle.'),
    f('Bajo los arcos', 11, '296, 2.2, -107', '290.5, 6.5, -95', 'Dovelas, claves y columnas.', 60),
    f('El nido', 11, '299, 11.5, -101', '294.2, 10.2, -93.6', 'Dos cigüeñas entre los jarrones.', 30),
    f('Al atardecer', 18.8, '272, 4, -82', '290, 6, -95', 'Desde el otro lado.', 45),
    f('De noche', 22.5, '283, 3, -118', '290, 5.5, -95', 'Piedra con luz cálida.'),
    f('En calidad mínima', 11, '283, 3, -118', '290, 5.5, -95', 'Menos detalle, misma silueta.', 48, 'minima'),
  ],
  datos: [],
  manual: [['Pasar por los arcos', 'Cruza la puerta andando por los tres huecos: https://santihernandis.github.io/puerto-neon/beta/'], ['El parecido', 'Es una versión inventada. ¿Se reconoce la puerta?']],
};
