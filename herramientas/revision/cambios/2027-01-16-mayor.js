'use strict';
const f = (titulo, h, o, d, mira, fov, calidad) => ({ titulo, mira, calidad, compresion: .4, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; P.car = null; P.x = (${o.split(',')[0]}); P.z = (${o.split(',')[2]}); for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, ${fov || 70});` });
module.exports = {
  titulo: 'Monumentos, parte 5: Plaza Mayor y mercado de San Miguel',
  resumen: ['Plaza con soportales por los que se puede andar, tiendas al fondo, balcones, tejados de pizarra y terrazas.', 'Mercado de hierro y cristal, con los puestos a la vista.', 'Es un diseño propio: el mural de los gatos y la estatua de la aguadora con su burro son inventados. Los pasos y los choques son los mismos.'],
  escenas: [
    f('La plaza', 11, '-74, 5, 60', '-74, 8, 32', 'Mural, torres y soportales.', 80),
    f('El mural', 18.8, '-93, 3, 46', '-58, 8, 56', 'Sol, luna y gatos en los tejados.', 80),
    f('La aguadora y su burro', 11, '-66, 3, 46', '-74, 4, 50', 'Antes había otro jinete.', 60),
    f('Bajo los soportales', 22.5, '-90, 2.5, 33.4', '-60, 3, 33.8', 'Farolillos y escaparates.'),
    f('El paso desde la calle', 11, '-70, 4, 8', '-74, 8, 26', 'Tres arcos para entrar.', 65),
    f('El mercado', 18.8, '-122, 3, 29', '-131, 5, 46', 'Hierro, cristal y puestos.'),
    f('En calidad mínima', 11, '-74, 5, 60', '-74, 8, 32', 'Menos detalle, misma silueta.', 80, 'minima'),
  ],
  datos: [],
  manual: [['Pasear por los soportales', 'Los pilares no paran al jugador, igual que antes. ¿Molesta? https://santihernandis.github.io/puerto-neon/beta/'], ['El mural', '¿Te gusta la idea de los gatos o prefieres otro dibujo?']],
};
