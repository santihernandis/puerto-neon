'use strict';
const f = (titulo, h, o, d, mira, calidad, fov) => ({ titulo, mira, calidad, compresion: .42, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; P.car = null; P.x = 300; P.z = 60; for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, ${fov || 50});` });
module.exports = {
  titulo: 'El Retiro, parte 5: verja, puertas, fuentes y mobiliario',
  resumen: ['El parque tiene verja con once puertas abiertas, dos fuentes con agua en movimiento, bancos, farolas propias, tres quioscos y un templete de música.', 'La estatua del parterre era un cilindro: ahora es una bailaora de bronce sobre una fuente.', 'Todo son diseños propios de Madrid Neón: no reproducen puertas ni monumentos reales.'],
  escenas: [
    f('La puerta norte', 11, '346.5, 2.4, -98', '344, 3.4, -83', 'Machones de piedra, arco de hierro y verja.'),
    f('La fuente de las ranas', 11, '350.5, 2.6, -56.5', '344, 1.6, -63', 'Tres tazas, agua que cae y bancos alrededor.'),
    f('La bailaora del parterre', 11, '342.6, 2.6, 144.6', '344, 3.2, 153', 'Antes, un cilindro. Falda, mantón y abanico.', undefined, 48),
    f('Un quiosco', 11, '337.6, 1.9, -46.5', '337, 1.9, -53.4', 'Por 3 € te devuelve salud.'),
    f('El templete al atardecer', 19.3, '320.5, 2.6, 181', '328.5, 2.4, 190.5', 'Columnas, barandilla y cubierta de cinc.'),
    f('El paseo de noche', 22.5, '340.8, 1.6, 8', '346, 1.6, 40', 'Farolas y bancos nuevos.'),
    f('En calidad mínima', 11, '342.6, 2.6, 144.6', '344, 3.2, 153', 'Menos detalle, mismas formas.', 'minima', 48),
  ],
  datos: [],
  manual: [['Las puertas', 'Entra andando y en coche por varias. https://santihernandis.github.io/puerto-neon/beta/'], ['Los quioscos', 'Acércate al mostrador y pide algo.'], ['La fluidez', '¿Va bien el parque en tu móvil?']],
};
