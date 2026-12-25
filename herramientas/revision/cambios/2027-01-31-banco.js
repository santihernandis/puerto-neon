/* El banco por dentro: de una sala vista desde fuera a un edificio de 19 salas con sótano. */
const IR = (x, z, yaw, pitch) => `CAP.limpia(); if (P.car) exitCar(true); if (P.inside) leave(); clearWanted(); S.time = 12; S.hp = 100; S.weapon = 'punos'; if (interiors.banco.id) enter(place('banco')); { const r = P.inside, n = !!r.camara; P.x = r.ox + (n ? ${x} : 0); P.z = n ? ${z} : r.oz + 4; P.mx = undefined; P.a = camYaw = ${yaw}; camPitch = ${pitch || .24}; paused = false; for (let k = 0; k < 14; k++) update(1 / 30); if (n) { BK.sus = 0; } paused = true; } renderer.render(scene, camera);`;
module.exports = {
  titulo: 'El Banco de la Villa por dentro',
  resumen: ['El banco pasa de una sala a 19, en dos plantas, con la cámara acorazada en el sótano.', 'Hay cinco controles seguidos: arco, tarjeta, clave, lector de mano y cámara acorazada.', 'Dentro de todos los locales la cámara es la misma que en la calle, y los mandos van hacia donde miras.', 'El «antes» es siempre la misma sala, porque no había otra.'],
  escenas: [
    { titulo: 'Patio de operaciones', mira: 'Antes se veía desde fuera y desde arriba. Ahora estás dentro.', calidad: 'alta', compresion: .4, foco: [50, 50], codigo: IR(4.5, 18.6, 3.6, .16) },
    { titulo: 'Control 2: acceso con tarjeta', mira: 'Puerta de acero con lector y luz roja, a la derecha de las ventanillas.', calidad: 'media', compresion: .4, foco: [50, 50], codigo: IR(9, 14, 2.95) },
    { titulo: 'Despacho de Dirección', mira: 'Mesa con la nota de la clave, librería y caja fuerte.', calidad: 'media', compresion: .4, foco: [50, 50], codigo: IR(-7, -.6, 3.14) },
    { titulo: 'Sala de control', mira: 'Los monitores enseñan lo que ven las cámaras de verdad.', calidad: 'media', compresion: .4, foco: [50, 50], codigo: IR(21.6, -.8, 3.3) },
    { titulo: 'Galería de láseres', mira: 'Cortinas que se encienden y se apagan por turnos.', calidad: 'baja', compresion: .4, foco: [50, 50], codigo: IR(4, -27.4, 3.14) },
    { titulo: 'La cámara acorazada, bajo el suelo', mira: 'Puerta redonda con volante y vigilante delante.', calidad: 'alta', compresion: .4, foco: [50, 50], codigo: IR(4, -44.6, 3.14) },
    { titulo: 'Dentro de la cámara', mira: 'Lingotes, billetes y cajas de alquiler.', calidad: 'media', compresion: .4, foco: [50, 50], codigo: IR(4, -52.6, 3.14) },
    { titulo: 'La taberna, con la cámara nueva', mira: 'El mismo cambio de cámara en los demás locales.', calidad: 'media', compresion: .4, foco: [50, 50], codigo: `CAP.limpia(); if (P.car) exitCar(true); if (P.inside) leave(); clearWanted(); enter(place('taberna')); P.x = P.inside.ox + 1; P.z = P.inside.oz + 4.4; P.a = camYaw = 2.9; camPitch = .24; paused = false; for (let k = 0; k < 14; k++) update(1 / 30); paused = true; renderer.render(scene, camera);` },
  ],
  datos: [{ titulo: 'Tamaño del banco', mira: 'Superficie que se puede recorrer.', calidad: 'minima', codigo: "return typeof SAL === 'undefined' ? '1 sala, 520 m²' : SAL.length + ' salas, ' + SAL.reduce((a, s) => a + (s.x1 - s.x0) * (s.z1 - s.z0), 0) + ' m²';" }],
  manual: [
    ['Entra en el banco y gira la cámara mientras andas', 'El personaje va siempre hacia donde miras'],
    ['Coge la tarjeta de la mesa de Atención personal cuando el empleado se levante', 'Abre el acceso de personal sin que salte nada'],
    ['Quédate en el pasillo delante de un vigilante', 'Sube la barra de sospecha y, si se llena, salta la alarma'],
    ['En Dirección mira la nota y teclea la clave', 'Se abre la escalera al sótano'],
    ['Usa la consola de la sala de control', 'Puedes congelar cámaras, autorizar tu mano y cortar los láseres'],
    ['Toca un láser', 'Luces rojas, sirena y vigilantes armados'],
    ['Sal por el montacargas del archivo', 'Apareces en el callejón de atrás'],
  ],
};
