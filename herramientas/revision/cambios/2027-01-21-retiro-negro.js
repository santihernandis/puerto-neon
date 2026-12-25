'use strict';
const f = (titulo, h, o, d, mira, fov, calidad) => ({ titulo, mira, calidad, compresion: .4, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; P.car = null; P.x = (${o.split(',')[0]}); P.z = (${o.split(',')[2]}); for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, ${fov || 75});` });
module.exports = {
  titulo: 'El Retiro en negro con Firefox para Android',
  resumen: ['El césped salía con textura de arena, y los caminos y la piedra, negros. Solo se ha visto en Firefox para Android.', 'Esas texturas ya no pasan por un lienzo: van directas a la gráfica.', 'El reflejo del estanque se dibuja antes de cada fotograma, no a mitad.', 'De noche, setos y copas ya no quedan casi negros, y las ramas pegadas a la cámara se deshacen.', 'El fallo no se ha podido reproducir en las pruebas, así que estas fotos no lo muestran: hay que comprobarlo en el móvil.'],
  escenas: [
    f('La fuente, como en tu captura', 19.4, '344, 3.5, 166', '344, 2, 140', 'Aquí deben verse iguales.'),
    f('Los setos de noche', 23, '344, 3.5, 156', '344, 1.5, 170', 'Verde oscuro en vez de negro.'),
    f('Ramas ante la cámara', 12, '309, 3.4, -22', '330, 1, -22', 'Ya no tapan el estanque.'),
    f('El estanque', 12, '330, 4, -52', '350, 0, -20', 'El reflejo sigue igual.'),
  ],
  datos: [],
  manual: [['El Retiro en Firefox para Android', 'Recarga y mira césped, caminos y fuentes: https://santihernandis.github.io/puerto-neon/beta/'], ['El resto de la ciudad en Firefox', 'Busca suelos o muros negros o con la textura cambiada.']],
};
