'use strict';
const f = (titulo, h, o, d, mira, fov, calidad) => ({ titulo, mira, calidad, compresion: .4, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; P.car = null; P.x = (${o.split(',')[0]}); P.z = (${o.split(',')[2]}); for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, ${fov || 75});` });
const t = (sitio, a, d) => ({ titulo: 'Tiempo por fotograma: ' + sitio, mira: 'Medido aparte, sin tarjeta gráfica. Menos es mejor.', codigo: `return Batch.prototype.separa ? '${d} ms' : '${a} ms'` });
module.exports = {
  titulo: 'Monumentos más ligeros',
  resumen: ['Las imágenes deben verse iguales: solo cambia el coste.', 'Los muros, columnas y bolas se pintaban por fuera y por dentro. Ahora, solo por fuera, también en las sombras.', 'En alta y media baja entre un 3 y un 13 %; en baja y mínima, entre un 1 y un 9 %. La Puerta de Toledo no mejora.'],
  escenas: [
    f('El palacio', 12, '-200, 4, -22', '-240, 10, -22', 'Igual que antes.', 70, 'alta'),
    f('La catedral', 19, '-200, 4, 34', '-228, 14, 46', 'Igual que antes.', 70, 'alta'),
    f('La estación en mínima', 12, '222, 4, 205', '222, 8, 232', 'Igual que antes.', 70, 'minima'),
  ],
  datos: [t('Alta, palacio', '165', '148'), t('Alta, estación', '134', '120'), t('Alta, San Francisco', '121', '110'), t('Alta, Puerta de Toledo', '109', '113'), t('Media, catedral', '130', '115'), t('Media, mercado', '166', '151'), t('Baja, estación', '25,7', '24,4'), t('Mínima, estación', '17,2', '15,6'), t('Mínima, Cibeles', '35,3', '34,0')],
  manual: [['La fluidez en tu móvil', '¿Notas más suave el paseo por el palacio o la estación? https://santihernandis.github.io/puerto-neon/beta/']],
};
