'use strict';
const f = (titulo, h, o, d, mira, fov, calidad) => ({ titulo, mira, calidad, compresion: .4, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; P.car = null; P.x = (${o.split(',')[0]}); P.z = (${o.split(',')[2]}); for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, ${fov || 75});` });
module.exports = {
  titulo: 'Monumentos, parte 8: San Francisco, banco, plaza de toros y Cuatro Torres',
  resumen: ['Banco con columnas, escalinata y una hucha dorada en el frontón.', 'San Francisco con gran cúpula, dos campanarios y naranjos.', 'Plaza de toros con arcos, gradas, barrera y puerta grande.', 'Cuatro torres de cristal con cuatro siluetas distintas.', 'He quitado dos casas sin puertas ni misiones que tapaban San Francisco.', 'Es un diseño propio: siluetas, relieves y emblemas son inventados.'],
  escenas: [
    f('El banco', 19.2, '158, 3, -74', '158, 9, -50', 'Columnas y hucha dorada.', 80),
    f('El banco de noche', 22.5, '158, 4, -76', '158, 9, -50', 'Ventanas y faroles encendidos.', 85),
    f('San Francisco desde la calle', 11, '-200, 4, 178', '-243, 12, 178', 'Antes lo tapaban dos casas.'),
    f('La plaza de toros', 11, '306, 4, -190', '306, 9, -230', 'Arcos, torres y azulejos.'),
    f('Desde la arena', 11, '306, 8, -262', '306, 7, -215', 'Gradas y barrera.', 85),
    f('Las Cuatro Torres', 11, '165, 60, -200', '165, 50, -323', 'Cuatro siluetas distintas.', 60),
    f('Las torres de noche', 22.5, '165, 60, -200', '165, 50, -323', 'Despachos encendidos.', 60),
    f('San Francisco en calidad mínima', 11, '-200, 4, 178', '-243, 12, 178', 'Menos detalle, misma silueta.', 75, 'minima'),
  ],
  datos: [],
  manual: [['Las dos casas que faltan ante San Francisco', '¿Bien sin ellas? Es fácil devolverlas. https://santihernandis.github.io/puerto-neon/beta/'], ['Entrar a la arena', 'Cruza la puerta grande andando y en coche.']],
};
