/* El conservatorio: dónde está, quién toca y qué suena. La música es original de este juego. */
// casilla en la acera sur de la Calle de Atocha; el portal da a la Calle del Doctor Mata, peatonal
const CONSERVA = { x: 140.56, z: 168.26, W: 12.5, D: 12.6, giro: -2.3816 };
// notas: [pulso en que entra, duración, nota MIDI]. Sección: v1 violines 1, v2 violines 2, va violas, vc chelos, cb contrabajos, ma maderas, tp trompas, tr trompetas, tb trombones, tu tuba, ti timbales
const MELODIA = [[74, 1.5], [76, .5], [77, 1], [81, 1], [82, 2], [81, 1], [79, 1], [79, 1.5], [77, .5], [76, 1], [74, 1], [73, 3], [0, 1], [69, 1], [74, 1], [77, 1.5], [76, .5], [72, 1], [77, 1], [81, 2], [79, 1.5], [82, .5], [81, 1], [79, 1], [76, 2], [73, 1], [76, 1],
  [77, 1.5], [79, .5], [81, 1], [82, 1], [84, 2], [82, 1], [79, 1], [81, 1.5], [77, .5], [72, 2], [74, 1], [76, 1], [77, 1], [74, 1], [70, 1.5], [74, .5], [79, 2], [77, 1], [74, 1], [70, 1], [74, 1], [73, 1], [76, 1], [81, 1], [79, 1], [74, 4]];
// un acorde por compás: [bajo, tres notas de relleno]
const COMPASES = [[38, 57, 62, 65], [46, 58, 62, 65], [43, 55, 58, 62], [45, 57, 61, 64], [38, 57, 62, 65], [41, 57, 60, 65], [43, 58, 62, 64], [45, 57, 61, 64], [46, 58, 62, 65], [36, 55, 60, 64], [41, 57, 60, 65], [38, 57, 62, 65], [43, 55, 58, 62], [46, 58, 62, 65], [45, 57, 61, 67], [38, 57, 62, 66]];
function partitura() {
  const n = []; let t = 0; for (const [m, d] of MELODIA) { if (m) { n.push([t, d, m, 'v1']); if (t >= 32) n.push([t, d, m - 12, 'ma']); if (t >= 48) n.push([t, d, m - 12, 'tr']); } t += d; }
  COMPASES.forEach((a, i) => {
    const b = i * 4, fin = i === 15; n.push([b, fin ? 4 : 2, a[0] + 12, 'vc'], [b, fin ? 4 : 3, a[0], 'cb']); if (!fin) n.push([b + 2, 2, a[0] + (i % 2 ? 12 : 19), 'vc']);
    for (let k = 0; k < (fin ? 1 : 8); k++) n.push([b + k * .5, fin ? 4 : .5, a[1 + (k % 2 ? 2 : k % 4 ? 1 : 0)], 'v2']); for (const k of [0, 2]) if (!fin || !k) n.push([b + k, fin ? 4 : 2, a[k ? 1 : 2], 'va']);
    if (i % 4 === 2 || i === 7) n.push([b + 1, 1, a[3] + 12, 'ma'], [b + 2, 2, a[2] + 12, 'ma']);
    if (i > 7) { n.push([b, 4, a[2], 'tp']); n.push([b, fin ? 4 : 3, a[1] - 12, 'tb'], [b, fin ? 4 : 3, a[3] - 12, 'tb'], [b, fin ? 4 : 2, a[0], 'tu']); } else if (i % 2) n.push([b + 2, 2, a[2], 'tp']);
    if (i > 7 && i % 2 || i === 0) n.push([b, 1, a[0] < 40 ? 38 : 45, 'ti']); if (i === 14) for (let k = 0; k < 8; k++) n.push([b + 2 + k * .25, .25, 45, 'ti']);
  });
  return n;
}
// clase de trombón: coral a cuatro voces, en blancas; la quinta persona dobla la voz de arriba
const CORAL = [[65, 58, 53, 46], [67, 58, 50, 43], [67, 58, 55, 51], [65, 57, 53, 41], [65, 58, 50, 46], [67, 60, 51, 48], [63, 57, 51, 41], [62, 58, 53, 46], [67, 60, 55, 51], [65, 57, 53, 50], [62, 58, 55, 43], [64, 58, 52, 48], [65, 57, 53, 41], [65, 58, 53, 50], [63, 57, 51, 41], [62, 58, 50, 46]];
const coral = () => CORAL.flatMap((a, i) => [0, 1, 2, 3, 0].map((v, k) => [i * 2, i % 8 === 7 ? 1.8 : 1.95, a[v], 'b' + k]));
// lo que se oye decir entre pasada y pasada
const DICE_MAESTRO = ['Más aire y menos prisa. Otra vez, desde el principio.', 'La vara llega antes que la nota, no después.', 'Esa sexta posición está más lejos de lo que te gustaría.', 'Bien. Ahora, escuchándoos.'];
const DICE_DIRECTORA = ['Gracias. Violas, que se os oiga. Desde el principio.', 'Metales, un poco menos. La sala ya os quiere.', 'Ese final, sin correr. Otra vez, por favor.', 'Mucho mejor. Una más y descansamos.'];
// orquesta: [instrumento, sección, radio, ángulo inicial, ángulo final, cuántos, cuántos en calidad baja]; ángulos en grados desde el fondo de la sala
const ORQUESTA = [['violin', 'v1', 3.7, -78, -34, 4, 3], ['violin', 'v1', 5.2, -76, -30, 5, 3], ['violin', 'v2', 3.7, -14, 14, 2, 2], ['violin', 'v2', 5.2, -18, 4, 3, 2], ['viola', 'va', 5.2, 16, 36, 3, 2], ['viola', 'va', 6.7, 6, 26, 3, 0], ['violin', 'v2', 6.7, -24, -6, 3, 0], ['chelo', 'vc', 3.9, 36, 78, 3, 2], ['chelo', 'vc', 5.4, 52, 78, 3, 1], ['bajo', 'cb', 7.4, 52, 76, 4, 2],
  ['flauta', 'ma', 8.4, -30, -20, 2, 1], ['clarinete', 'ma', 8.4, -10, 8, 3, 2], ['fagot', 'ma', 8.4, 18, 28, 2, 1], ['trompa', 'tp', 10.1, -38, -20, 4, 2], ['trompeta', 'tr', 10.1, -9, 5, 3, 2], ['trombon', 'tb', 10.1, 14, 28, 3, 2], ['tuba', 'tu', 10.1, 36, 36, 1, 1], ['timbal', 'ti', 11.6, -2, -2, 1, 1]];

export { CONSERVA, DICE_DIRECTORA, DICE_MAESTRO, ORQUESTA, coral, partitura };
