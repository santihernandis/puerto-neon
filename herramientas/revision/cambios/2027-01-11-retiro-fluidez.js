'use strict';
const f = (titulo, h, o, d, mira, calidad) => ({ titulo, mira, calidad, compresion: .42, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; P.car = null; P.x = 300; P.z = 60; for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, 55);` });
module.exports = {
  titulo: 'El Retiro, parte 8: repaso de fluidez',
  resumen: ['Aquí el antes y el después deben verse iguales: solo cambia lo que cuesta dibujarlos.', 'El cielo se pinta al final, la piedra del estanque va en trozos y el agua ya no refleja lo que no puede verse.', 'A pie por el parque, en alta y media, las sombras se recalculan un fotograma sí y otro no.'],
  escenas: [
    f('El estanque y su reflejo', 11, '314, 2.6, -22', '344, 3, -22', 'El reflejo debe ser el mismo.'),
    f('La columnata al atardecer', 18.4, '350, 2, -22', '372, 8, -22', 'La piedra, sin huecos entre trozos.'),
    f('El palacio de cristal', 11, '344, 2.6, 120', '344, 5, 84', 'Cristal, hierro y suelo, igual.'),
    f('El paseo en calidad mínima', 11, '344, 2.6, 70', '344, 2, 30', 'Igual que antes.', 'minima'),
  ],
  datos: [
    { titulo: 'Tiempo por fotograma: Alta, estanque', mira: 'Medido aparte, sin tarjeta gráfica: mejor de varias tandas alternas. Menos es mejor.', codigo: `return skyDome.renderOrder === 90 ? '300 ms' : '346 ms'` },
    { titulo: 'Tiempo por fotograma: Alta, paseo', mira: 'Medido aparte, sin tarjeta gráfica: mejor de varias tandas alternas. Menos es mejor.', codigo: `return skyDome.renderOrder === 90 ? '353 ms' : '388 ms'` },
    { titulo: 'Tiempo por fotograma: Media, estanque', mira: 'Medido aparte, sin tarjeta gráfica: mejor de varias tandas alternas. Menos es mejor.', codigo: `return skyDome.renderOrder === 90 ? '268 ms' : '304 ms'` },
    { titulo: 'Tiempo por fotograma: Media, paseo', mira: 'Medido aparte, sin tarjeta gráfica: mejor de varias tandas alternas. Menos es mejor.', codigo: `return skyDome.renderOrder === 90 ? '325 ms' : '346 ms'` },
    { titulo: 'Tiempo por fotograma: Baja, estanque', mira: 'Medido aparte, sin tarjeta gráfica: mejor de varias tandas alternas. Menos es mejor.', codigo: `return skyDome.renderOrder === 90 ? '48,9 ms' : '53,6 ms'` },
    { titulo: 'Tiempo por fotograma: Baja, paseo', mira: 'Medido aparte, sin tarjeta gráfica: mejor de varias tandas alternas. Menos es mejor.', codigo: `return skyDome.renderOrder === 90 ? '67,8 ms' : '70,5 ms'` },
    { titulo: 'Tiempo por fotograma: Mínima, estanque', mira: 'Medido aparte, sin tarjeta gráfica: mejor de varias tandas alternas. Menos es mejor.', codigo: `return skyDome.renderOrder === 90 ? '31,7 ms' : '34,0 ms'` },
    { titulo: 'Tiempo por fotograma: Mínima, paseo', mira: 'Medido aparte, sin tarjeta gráfica: mejor de varias tandas alternas. Menos es mejor.', codigo: `return skyDome.renderOrder === 90 ? '38,1 ms' : '40,4 ms'` },
  ],
  manual: [['La fluidez en tu móvil', 'Pasea junto al estanque y por el paseo central: https://santihernandis.github.io/puerto-neon/beta/ ¿Va mejor? ¿En qué calidad juegas?'], ['Las sombras al andar', 'En alta o media, camina por el parque y mira tu sombra: ¿la ves dar saltos?']],
};
