'use strict';
const e = (titulo, mira, hora, c, calidad) => ({ titulo, mira, calidad: calidad || 'media', compresion: .4, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${hora}; P.mesh.visible = false; P.car = null; P.x = ${c[0]}; P.z = ${c[2]}; for (const k of [...peds]) scene.remove(k.mesh); peds.length = 0; for (let i = 0; i < 3; i++) CAP.pinta(${c.join(',')});` });
module.exports = {
  titulo: 'La Latina con edificios reales',
  resumen: ['72 edificios con la planta que tienen en OpenStreetMap, reducida al 72 % para que quepa en el mapa.', 'Las plantas son reales en 44 edificios y estimadas por los vecinos en 28. Solo 22 traen color de fachada.', 'Balcones, ventanas, tiendas y rótulos son diseño propio con las reglas del barrio: los datos no dicen cómo es cada fachada.', 'Datos: © colaboradores de OpenStreetMap, vía Overture Maps (ODbL).'],
  escenas: [
    e('El barrio desde arriba', 'La forma irregular de las manzanas, los patios y las calles en diagonal.', 12, [-131, 48, 122, -152, 0, 94, 60]),
    e('Cava Baja', 'Calle estrecha de adoquín, balcones de forja, portales y tiendas.', 12, [-165, 1.9, 96, -140, 4, 79, 62]),
    e('Cava Alta de noche', 'Farolillos de pared y escaparates encendidos.', 22, [-165, 1.9, 111, -140, 4, 96, 62]),
    e('La plazuela', 'Fuente, terrazas y árboles delante de las casas.', 12, [-114, 2.2, 115, -140, 6, 98, 66]),
    e('Calle de la Ruda', 'Edificios de distinta altura en la misma acera.', 17, [-80, 1.9, 190, -105, 5, 175, 62]),
    e('La plazuela en calidad mínima', 'Lo mismo simplificado: sin relieve en los huecos ni molduras.', 12, [-114, 2.2, 115, -140, 6, 98, 66], 'minima'),
  ],
  manual: [['Pasea por la Cava Baja y la Cava Alta', 'Que quepas bien y la cámara no moleste en las calles estrechas.'], ['Conduce por la calle de Toledo y la carrera de San Francisco', 'Que no baje mucho la fluidez al pasar por el barrio.'], ['Compara con el barrio que conoces', 'Dime qué edificio o detalle no te cuadra.'], ['Entra a pie en las plazuelas de noche', 'Que haya luz suficiente.']],
};
