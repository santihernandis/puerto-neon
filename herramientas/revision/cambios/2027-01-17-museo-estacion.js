'use strict';
const f = (titulo, h, o, d, mira, fov, calidad) => ({ titulo, mira, calidad, compresion: .4, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; P.car = null; P.x = (${o.split(',')[0]}); P.z = (${o.split(',')[2]}); for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, ${fov || 75});` });
module.exports = {
  titulo: 'Monumentos, parte 6: Museo del Prado y Atocha',
  resumen: ['Museo con pórtico, galería de columnas, dos cúpulas, lucernario y jardín delantero.', 'Estación con gran arco de cristal, palmeras dentro, torres y un reloj que marca la hora del juego.', 'He quitado una casa sin puertas ni misiones que tapaba media estación.', 'Es un diseño propio: relieves, telas, emblema y la estatua de la pintora son inventados.'],
  escenas: [
    f('El museo', 11, '198, 4, 105', '232, 7, 105', 'Pórtico, galería y cúpulas.'),
    f('El museo de noche', 22.5, '198, 4, 105', '232, 7, 105', 'Ventanas encendidas.'),
    f('La pintora', 11, '213, 2.5, 112', '226, 5, 113', 'Estatua inventada y telas de colores.', 60),
    f('La estación', 11, '222, 5, 205', '222, 11, 245', 'La casa de la izquierda ya no la tapa.'),
    f('La estación de noche', 22.5, '222, 5, 205', '222, 11, 245', 'Reloj en hora y cristal iluminado.'),
    f('Al pie del arco', 19.2, '212, 3, 232', '226, 9, 245', 'Marquesina y palmeras tras el cristal.', 85),
    f('En calidad mínima', 11, '222, 5, 205', '222, 11, 245', 'Menos detalle, misma silueta.', 75, 'minima'),
  ],
  datos: [],
  manual: [['La casa que falta junto a la estación', '¿Bien sin ella? Es fácil devolverla. https://santihernandis.github.io/puerto-neon/beta/'], ['El reloj de la estación', 'Mira si marca la misma hora que el juego.']],
};
