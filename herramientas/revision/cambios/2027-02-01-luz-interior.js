/* La luz de los interiores sale de cada foco. */
const LI = (id, x, z, yaw, pitch, hora, alarma) => `CAP.limpia(); if (P.car) exitCar(true); if (P.inside) leave(); clearWanted(); S.hp = 100; S.weapon = 'punos'; S.time = ${hora}; enter(place('${id}')); P.x = P.inside.ox + ${x}; P.z = ${z}; P.mx = undefined; P.a = camYaw = ${yaw}; camPitch = ${pitch}; paused = false; ${alarma ? "BK.suena('prueba');" : ''} for (let k = 0; k < 17; k++) { S.hp = 100; P.stun = 0; update(1 / 30); if (typeof BK !== 'undefined' && !${!!alarma}) BK.sus = 0; } paused = true; S.time = ${hora}; updateSky(0); renderer.render(scene, camera);`;
const e = (titulo, mira, calidad, codigo) => ({ titulo, mira, calidad, compresion: .4, foco: [50, 50], codigo });
module.exports = {
  titulo: 'La luz de los interiores sale de cada foco',
  resumen: ['Dentro ya no hay un brillo parejo: alumbran las lámparas, las ventanas, las pantallas y las sirenas.', 'Las paredes y los muebles tapan la luz, y la gente da sombra hacia el lado contrario del foco.', 'La claraboya y las puertas de cristal cambian con la hora.', 'El metro conserva la luz que tenía.'],
  escenas: [
    e('Banco: sol por la claraboya', 'Manchas de sol en el suelo, con la sombra de los nervios del techo.', 'alta', LI('banco', 0, 12, 0, .2, 10)),
    e('Banco: el patio de noche', 'Sin sol, quedan las lámparas y los apliques.', 'media', LI('banco', -4, 20, 3.14, .1, 23)),
    e('Banco: Dirección', 'La luz cae desde los plafones y se apaga hacia las esquinas.', 'media', LI('banco', -7, -2.4, 3.14, .24, 12)),
    e('Banco: archivo', 'Algunos tubos están fundidos y dejan zonas oscuras.', 'media', LI('banco', -11, -20, 1.57, .24, 12)),
    e('Banco: alarma en el sótano', 'El rojo sale de la sirena de la escalera.', 'media', LI('banco', 4, -24, 0, .24, 23, 1)),
    e('Taberna', 'Luz cálida bajo cada lámpara.', 'media', LI('taberna', 1, 4, 2.9, .24, 21)),
    e('Casa', 'La tele y la ventana también alumbran.', 'baja', LI('casa', 0, 3, 3.14, .24, 12)),
    e('Discoteca', 'Luz morada del techo y de colores desde la pista.', 'baja', LI('disco', 0, 4, 3.14, .24, 23)),
  ],
  datos: [{ titulo: 'Focos dentro del banco', mira: 'Cuántas luces alumbran de verdad.', calidad: 'minima', codigo: "if (typeof LS === 'undefined') return 'ninguno: brillo parejo'; clearWanted(); enter(place('banco')); update(1 / 30); return BK.focos.length + ' focos';" }],
  manual: [['Entra en el banco a mediodía y vuelve de noche', 'De día entra el sol por la claraboya; de noche solo alumbran las lámparas'], ['Pasea por el archivo del sótano', 'Hay zonas claras y oscuras, y tu sombra cambia de lado'], ['Haz saltar la alarma', 'Bajan las lámparas y el rojo late desde las sirenas'], ['Entra en la discoteca, la taberna y la catedral', 'Cada una tiene su propio color de luz']],
};
