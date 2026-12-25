'use strict';
// lleva a los animales a la situación de la foto; en la versión anterior no existen y se ve el mismo sitio vacío
const f = (titulo, h, o, d, mira, prepara, calidad, fov) => ({ titulo, mira, calidad, compresion: .45, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; P.mesh.visible = false; P.car = null; P.x = 300; P.z = 60; const hay = typeof FAUNA !== 'undefined'; for (let i = 0; i < 3; i++) CAP.pinta(${o}, ${d}, ${fov || 45}); ${prepara ? `if (hay) { ${prepara} }` : ''} for (let i = 0; i < 2; i++) CAP.pinta(${o}, ${d}, ${fov || 45});` });
const corre = n => `for (let i = 0; i < ${n}; i++) updateGfx(scene, camera, S.time, FAUNA.t + 1 / 30, camera.position.x, camera.position.z, false);`;
module.exports = {
  titulo: 'El Retiro, parte 4: animales',
  resumen: ['Hay palomas, gorriones, ardillas, patos con crías, pavos reales y perros de paseo con su dueño.', 'Reaccionan a quien se acerca, a los coches y al ruido: vuelan, trepan, huyen o ladran.', 'No se les puede hacer daño. Todos los modelos son propios.'],
  escenas: [
    f('Palomas en el paseo', 11, '344, 1.1, 68.5', '344, .2, 62.5', 'Caminan y picotean.', corre(40)),
    f('Un pavo real', 11, '362.6, 1.4, 100.6', '364, .9, 95.5', 'Abre la cola de vez en cuando.', "const k = FAUNA.pavos[0]; k.x = 364; k.z = 95.5; k.a = -.2; k.modo = 'abre'; k.t = 99; " + corre(60)),
    f('La pata y sus crías', 11, '326, 1.3, -6.2', '322.8, -.3, -9.4', 'Las crías la siguen en fila.', corre(30)),
    f('Palomas al atardecer', 19, '344, 1.1, 68.5', '344, .2, 62.5', 'Luz y sombras.', corre(40)),
    f('En calidad mínima', 11, '344, 1.1, 68.5', '344, .2, 62.5', 'Menos pájaros, mismo comportamiento.', corre(40), 'minima'),
  ],
  datos: [],
  manual: [['Las palomas', 'Corre hacia una bandada en el paseo central. https://santihernandis.github.io/puerto-neon/beta/'], ['Los perros', 'Acércate despacio a uno, en los paseos laterales: te saluda y su dueño se para.'], ['Las ardillas', 'Se esconden detrás del tronco cuando te acercas.'], ['Los sonidos', 'Ladridos, aleteo, graznidos y el grito del pavo real. Yo no puedo oírlos: ¿suenan bien?']],
};
