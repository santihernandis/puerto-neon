'use strict';
const f = (titulo, h, o, d, mira, fov, calidad) => ({ titulo, mira, calidad, compresion: .42, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; P.car = null; P.x = (${o.split(',')[0]}); P.z = (${o.split(',')[2]}); for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, ${fov || 60});` });
module.exports = {
  titulo: 'Monumentos, parte 3: Sol y Gran Vía',
  resumen: ['En Sol: casa del reloj, un farolero a caballo y un gato que se estira hacia un madroño.', 'En la Gran Vía: una torre de radio escalonada, un edificio en proa y una rotonda con cúpula y una golondrina dorada.', 'Son diseños propios inspirados en la zona, no copias. El reloj marca la hora del juego.', 'Tres de las cuatro vistas de la prueba «huella» apuntan ahora a otras calles, porque enfocaban edificios que ya no deben ser iguales que antes.'],
  escenas: [
    f('La casa del reloj', 11, '-12, 3, -20', '-20, 12, 14', 'El reloj marca las once.', 50),
    f('El farolero', 18.8, '-10, 4, -21', '-18, 5, -14', 'Estatua de bronce con un farol en alto.', 45),
    f('El gato del madroño', 11, '17, 2.8, -19.5', '20, 3.4, -16', 'Tiene la cola en alto y mira las frutas.', 50),
    f('La torre de la radio', 11, '50, 4, -104', '20, 20, -125', 'Escalonada, con linterna y antena.', 75),
    f('La rotonda', 18.8, '72, 5, -95', '83, 17, -66', 'Cúpula de pizarra y golondrina.', 65),
    f('Sol de noche', 22.5, '-12, 3, -20', '-20, 9, 14', 'Reloj, ventanas y farol encendidos.', 62),
    f('En calidad mínima', 11, '-12, 3, -20', '-20, 9, 14', 'Menos detalle, misma silueta.', 62, 'minima'),
  ],
  datos: [],
  manual: [['El reloj', 'Mira el reloj de Sol a distintas horas: https://santihernandis.github.io/puerto-neon/beta/#metro-1'], ['La Gran Vía', '¿Se distinguen bien los tres edificios nuevos al pasar en coche?']],
};
