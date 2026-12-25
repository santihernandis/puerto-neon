'use strict';
const f = (titulo, h, o, d, mira, fov, calidad) => ({ titulo, mira, calidad, compresion: .4, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; P.car = null; P.x = (${o.split(',')[0]}); P.z = (${o.split(',')[2]}); for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, ${fov || 70});` });
module.exports = {
  titulo: 'Monumentos, parte 4: Palacio Real y Almudena',
  resumen: ['Palacio y catedral nuevos, de diseño propio: ni la planta, ni los relieves ni las estatuas copian los reales.', 'Ocho casas los tapaban desde la calle de Bailén. Las he quitado y ahora hay una plaza con jardines, estatuas de oficios y un patio con verja.', 'Es el primer cambio de esta serie que modifica los choques: donde había casas, ahora se puede pasar. El resto de la ciudad es idéntico.'],
  escenas: [
    f('El palacio desde la calle', 11, '-204, 4, -22', '-244, 12, -22', 'Antes solo se veían casas.', 75),
    f('La catedral', 11, '-206, 4, 34', '-246, 16, 56', 'Torres con campanas y cúpula de pizarra.'),
    f('A lo largo de la plaza', 18.8, '-210, 4, -48', '-246, 9, -10', 'Jardines y figuras en lo alto.'),
    f('Rosetón y pórtico', 11, '-222, 7, 58', '-237, 10, 58', 'Vidrieras de colores.', 50),
    f('El palacio de noche', 22.5, '-204, 4, -22', '-244, 12, -22', 'Ventanas y farolas encendidas.', 75),
    f('Desde el aire', 11, '-165, 60, 20', '-250, 0, 15', 'Las casas que ya no están y la plaza nueva.', 60),
    f('En calidad mínima', 11, '-204, 4, -22', '-244, 12, -22', 'Menos detalle, misma silueta.', 75, 'minima'),
  ],
  datos: [],
  manual: [['La plaza nueva', '¿Te parece bien haber quitado esas casas para que se vean el palacio y la catedral?'], ['Pasear por la plaza', 'Entra en el palacio, la catedral y el patio de la verja: https://santihernandis.github.io/puerto-neon/beta/']],
};
