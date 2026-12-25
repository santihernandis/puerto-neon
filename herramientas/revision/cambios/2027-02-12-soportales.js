/* Paredes de los pasos de la Plaza Mayor, que solo se veían desde dentro del edificio. */
const e = (titulo, mira, v) => ({ titulo, mira, calidad: 'media', compresion: .4, foco: [50, 50], codigo: `P.ocio = null; avisa('vida', .01); CAP.limpia(); if (P.car) exitCar(true); if (P.inside) leave(); S.time = 12; const X = -283, Z = 45.5; P.x = X + ${v[0]}; P.z = Z + ${v[2]}; update(.01); CAP.pinta(X + ${v[0]}, ${v[1]}, Z + ${v[2]}, X + ${v[3]}, ${v[4]}, Z + ${v[5]}, 65);` });
module.exports = {
  titulo: 'Plaza Mayor: paredes de los pasos',
  resumen: ['Las paredes laterales de los dos pasos de salida estaban puestas del revés y desde dentro no se veían: se veía la calle a través.', 'Ahora se ven, con su piedra y sus ventanas.', 'En esta ronda solo se han pasado las pruebas que tocan a la plaza, no la tanda completa.'],
  escenas: [
    e('Paso norte', 'A los lados debe haber pared, no calle.', [0, 1.9, -14.5, 0, 2.6, -30]),
    e('Paso sur', 'Lo mismo en la otra salida.', [0, 1.9, 14.5, 0, 2.6, 30]),
    e('Desde los soportales', 'La pared cierra el hueco junto a la tienda.', [12, 1.8, 17, 4, 2.5, 24]),
  ],
  datos: [],
  manual: [['Entra y sal andando por los dos pasos', 'Las paredes se ven por los dos lados.']],
};
