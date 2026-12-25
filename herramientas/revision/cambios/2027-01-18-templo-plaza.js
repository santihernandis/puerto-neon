'use strict';
const f = (titulo, h, o, d, mira, fov, calidad) => ({ titulo, mira, calidad, compresion: .4, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; P.car = null; P.x = (${o.split(',')[0]}); P.z = (${o.split(',')[2]}); for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, ${fov || 75});` });
module.exports = {
  titulo: 'Monumentos, parte 7: Templo de Debod, plaza de España y teatro',
  resumen: ['Templo de arenisca con dos puertas, columnas y láminas de agua en movimiento.', 'Plaza con un monumento inventado: una niña que vuela una cometa y su perro. Detrás, el rascacielos escalonado.', 'Teatro con soportales, carteles, marquesina de bombillas y máscaras.', 'He quitado un edificio sin puertas ni misiones que tapaba la plaza desde la calle.', 'Es un diseño propio: relieves, esculturas y carteles son inventados.'],
  escenas: [
    f('El templo', 11, '-262, 2.5, -168', '-274, 3, -188', 'Puerta, columnas y agua.'),
    f('El templo al atardecer', 19.2, '-262, 2.5, -160', '-274, 4, -188', 'Reflejos en el agua.'),
    f('La plaza desde la calle', 11, '-160, 4, -150', '-160, 20, -215', 'Antes lo tapaba un edificio.', 80),
    f('La niña, su cometa y su perro', 11, '-153, 2.5, -173', '-160, 9, -190', 'Antes había dos jinetes.'),
    f('El teatro', 11, '-168, 4, -34', '-168, 8, -10', 'Soportales, carteles y máscaras.', 80),
    f('El teatro de noche', 22.5, '-168, 4, -34', '-168, 8, -10', 'Vestíbulo encendido.', 80),
    f('La plaza en calidad mínima', 11, '-160, 4, -150', '-160, 20, -215', 'Menos detalle, misma silueta.', 80, 'minima'),
  ],
  datos: [],
  manual: [['El edificio que falta ante la plaza', '¿Bien sin él? Es fácil devolverlo. https://santihernandis.github.io/puerto-neon/beta/'], ['El templo de noche', '¿Te parece demasiado oscuro?']],
};
