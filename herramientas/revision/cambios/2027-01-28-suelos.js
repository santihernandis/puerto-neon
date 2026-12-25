/* Suelos con volumen: calzada, bordillos, pavimentos por barrio y baches. */
// ojo y mira en coordenadas de una calle: [avance 0-1, lado, alto] y [metros más allá, lado]
const v = (titulo, mira, hora, calle, ojo, a, calidad, fov) => ({ titulo, mira, calidad: calidad || 'media', compresion: .4, foco: [50, 60], codigo: `CAP.limpia(); S.time = ${hora}; P.mesh.visible = false; const [A, B] = '${calle}'.split('-'), e = EDGES.find(e => e.a.id === A && e.b.id === B), q = edgePt(e, ${ojo[0]} * e.len, ${ojo[1]}), w = edgePt(e, ${ojo[0]} * e.len + ${a[0]}, ${a[1]}); CAP.pinta(q.x, ${ojo[2]}, q.z, w.x, .2, w.z, ${fov || 55});` });
module.exports = {
  titulo: 'Suelos nuevos: baldosas, bordillos, asfalto y baches',
  resumen: ['La calzada queda unos 12 cm por debajo de la acera, con rígola, bordillo de granito por piezas y vados de botones en los pasos de peatones.', 'Hay seis pavimentos de acera y plaza, y cada barrio usa los suyos: losa de granito, loseta de cuatro pastillas, losa de árido, adoquín, espiga y botones.', 'El asfalto tiene árido, rodadas, parches, zanjas, grietas, tapas, rejillas y pintura gastada. Los socavones son huecos de verdad, y algunos tienen agua.', 'Los dibujos son propios, hechos según los tipos de pavimento habituales de Madrid. No he conseguido fotos de calle para compararlos.'],
  escenas: [
    v('Un socavón', 'Antes era una mancha pintada. Ahora tiene borde roto y fondo.', 11, 'GAL-CIB', [.235, 3.36, 1.5], [2.4, 3.4], 'alta', 50),
    v('Acera de Lavapiés', 'Loseta de cuatro pastillas, bordillo y registro.', 12, 'ANT-LAV', [.4, -7, 1.6], [-6, -4.5]),
    v('Paso de peatones en Gran Vía', 'Vado de botones, rígola y pintura gastada.', 12, 'GAL-CIB', [.12, 8.6, 1.6], [-4, 5.6]),
    v('Calle de las Huertas', 'Adoquín en espiga.', 17, 'ANT-NEP', [.4, 0, 1.6], [7, 1]),
    v('Calle del Arenal', 'Losas de granito a rompejuntas.', 17, 'SOL-OPE', [.5, 1, 1.6], [6, 2]),
    v('Calle Mayor', 'Badén con dientes, zanja y parches.', 12, 'SOL-MAY', [.5, 0, 1.7], [7, 1]),
    v('Calle de Toledo de noche', 'Los suelos con la luz de las farolas.', 22.5, 'LAT-PTO', [.3, 3, 1.7], [8, 5]),
    v('Calle de Toledo, calidad mínima', 'Lo mismo en los móviles modestos.', 12, 'LAT-PTO', [.35, 3, 1.5], [7, 4.5], 'minima'),
  ],
  datos: [{ titulo: 'Relieve de la calle', mira: 'Recuento en el mapa.', codigo: "return typeof VADOS === 'undefined' ? 'Todo al mismo nivel; baches pintados' : VADOS.length + ' vados · ' + HOYOS.length + ' socavones con hueco · bordillo de ' + Math.round(HONDO * 100 - 2.5) + ' cm'" }],
  manual: [['Cruza una calle andando', 'El personaje baja y sube el bordillo sin tropezar'], ['Sube a la acera con el coche', 'El coche se inclina y bota'], ['Pasa por un socavón', 'Se ve el hueco y la suspensión lo nota'], ['Pasea de Sol a Lavapiés mirando al suelo', 'Cambia el tipo de baldosa según el barrio'], ['Mira a lo lejos en una calle larga', 'Las juntas no deberían parpadear demasiado en tu pantalla']],
};
