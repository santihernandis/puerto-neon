/* Retoques del Retiro: fuera los árboles sencillos y laberinto despejado. */
const foto = (p, t, fov) => `S.time=11;CAP.limpia();P.x=${t[0]};P.z=${t[2]};P.mesh.visible=false;CAP.pinta(${p.join()},${t.join()},${fov});`;
const e = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'media', compresion: .4, foco: [50, 50], codigo });
module.exports = {
  titulo: 'Retiro: árboles y laberinto',
  resumen: ['Ya no queda ningún árbol de los sencillos dentro de la verja ni pegado a ella.', 'Ningún árbol pisa ni tapa el laberinto, y sus setos tienen hojas.'],
  escenas: [
    e('Desde arriba', 'Todos los árboles son de los detallados.', foto([345, 150, 330], [345, 0, 150], 55)),
    e('Desde la calle', 'La franja de la verja, sin árboles sencillos.', foto([440, 40, 60], [380, 0, 100], 60)),
    e('Laberinto', 'Se ve entero, sin copas encima.', foto([264, 26, 78], [292, 0, 104], 55)),
    e('Laberinto desde dentro', 'Setos con hojas.', foto([285, 1.7, 84], [285, 1.4, 96], 65)),
  ],
  datos: [], manual: [['Laberinto', 'Entra por el lado del parque y busca el gato del centro']],
};
