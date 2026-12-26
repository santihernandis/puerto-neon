/* El Retiro rehecho: cascada con cueva, lago de las garzas con isla y puente, arroyo, laberinto y bosquetes. */
const foto = (p, t, fov) => `S.time=11;CAP.limpia();P.x=${t[0]};P.z=${t[2]};P.mesh.visible=false;CAP.pinta(${p.join()},${t.join()},${fov});`;
module.exports = {
  titulo: 'El Retiro, rehecho',
  resumen: ['El parque ocupa su sitio entero, con zonas nuevas en lugar de una masa de árboles.', 'Cascada con cueva detrás, lago con isla y puente, arroyo con puentecillos y un laberinto.', 'Tres gatos de cristal escondidos: ahora son trece.'],
  escenas: [
    { titulo: 'Desde arriba', mira: 'Zonas distintas y claros entre los árboles.', calidad: 'media', compresion: .4, foco: [50, 50], codigo: foto([345, 230, 330], [345, 0, 40], 55) },
    { titulo: 'La cascada', mira: 'La peña, la caída de agua y el estanque.', calidad: 'media', compresion: .4, foco: [50, 50], codigo: foto([345, 6, -104], [345, 4, -138], 60) },
    { titulo: 'Lago de las garzas', mira: 'El puente de madera hasta la isla.', calidad: 'media', compresion: .4, foco: [50, 50], codigo: foto([296, 9, 262], [345, 0, 240], 60) },
    { titulo: 'Laberinto', mira: 'Hay un premio en el centro.', calidad: 'media', compresion: .4, foco: [50, 50], codigo: foto([264, 26, 78], [292, 0, 104], 55) },
    { titulo: 'Arroyo', mira: 'El agua corre y se cruza por los puentecillos.', calidad: 'media', compresion: .4, foco: [50, 50], codigo: foto([401.5, 8, -62], [401, 0, -34], 60) },
  ],
  datos: [], manual: [['Gatos de cristal', 'Hay uno en la cueva, otro en el laberinto y otro en la isla']],
};
