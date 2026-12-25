'use strict';
const f = (titulo, h, o, d, mira, fov, calidad) => ({ titulo, mira, calidad, compresion: .4, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; P.car = null; P.x = (${o.split(',')[0]}); P.z = (${o.split(',')[2]}); for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, ${fov || 75});` });
module.exports = {
  titulo: 'Monumentos, parte 9: Neptuno, Colón y Puerta de Toledo',
  resumen: ['Fuente de la barquera: una mujer en su barca y dos carpas de bronce que echan agua.', 'Columna de la vigía: una mujer con catalejo, maroma dorada y cuatro proas.', 'Puerta de los oficios: dos arcos, emblemas, una campana y cuatro figuras.', 'Es un diseño propio: todas las figuras son inventadas y distintas de las reales. No se ha quitado ninguna casa.'],
  escenas: [
    f('La fuente de la barquera', 11, '198, 3, 55', '195, 4, 45', 'Barca, carpas y agua en movimiento.', 60),
    f('La barquera de lado', 19.2, '187, 4, 49', '195, 4.5, 45', 'Remo y sombrero.', 65),
    f('La columna de la vigía', 11, '212, 4, -178', '212, 8, -200', 'Maroma dorada y proas.'),
    f('La vigía', 11, '216, 18, -193', '212, 16.3, -200', 'Catalejo y pañuelo.', 45),
    f('La puerta de los oficios', 11, '-143, 3.5, 206', '-150, 7, 220', 'Dos arcos y figuras en lo alto.'),
    f('La puerta de noche', 22.5, '-143, 3.5, 206', '-150, 7, 220', 'Faroles bajo los arcos.'),
    f('La fuente en calidad mínima', 11, '198, 3, 55', '195, 4, 45', 'Menos detalle, misma silueta.', 60, 'minima'),
  ],
  datos: [],
  manual: [['¿Se reconocen las glorietas?', 'Las figuras son inventadas a propósito. https://santihernandis.github.io/puerto-neon/beta/'], ['Conducir por las glorietas', 'Da una vuelta a cada una: los choques son los de antes.']],
};
