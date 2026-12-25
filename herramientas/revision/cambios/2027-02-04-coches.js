/* 20 coches nuevos y carrocerías con superficies curvas. */
const e = (titulo, mira, calidad, codigo) => ({ titulo, mira, calidad, compresion: .45, foco: [50, 60], codigo });
// pasarela en el campo: tipos nuevos o, en la versión anterior, los que había entonces
const FILA = (nuevos, viejos, colores, giro, hora = 11) => `CAP.limpia(); if (P.car) exitCar(true); if (P.inside) leave(); clearWanted(); P.mesh.visible = false; S.time = ${hora}; const hay = typeof COCHES !== 'undefined', l = hay ? ${JSON.stringify(nuevos)} : ${JSON.stringify(viejos)}, X = -440, Z = 100; P.x = X; P.z = Z + 12; l.forEach((t, i) => { const c = spawnCar(t, X + (i - (l.length - 1) / 2) * 3.5, Z, ${giro}, ${JSON.stringify(colores)}[i]); c.keep = true; }); $('toast').textContent = ''; CAP.pinta(X, 2.3, Z + 15, X, .8, Z, l.length > 2 ? 37 : 26);`;
const G4 = ['#f0c23a', '#9fc4bd', '#1d5fa8', '#c9ccce'], SEIS = ['sedan', 'deportivo', 'furgo', 'taxi'];
module.exports = {
  titulo: '20 coches nuevos y más realistas',
  resumen: ['20 modelos nuevos de diseño y marca inventados: del urbano eléctrico al superdeportivo, pasando por clásicos, todocaminos, una camioneta y un descapotable.', 'La chapa es curva, con pasos de rueda, juntas, faros con lente, parrillas, matrículas, tiradores y siete llantas distintas.', 'Los de siempre (sedán, taxi, patrulla, deportivo y furgonetas) también estrenan carrocería.', 'Cada uno tiene su velocidad, peso, facilidad para volcar, colores y precio. Circulan por la calle y se venden en Autos Goya.'],
  escenas: [
    e('Pequeños y compactos', 'Chispa, Canica 63, Nube y Linde. Antes todos eran el mismo sedán.', 'alta', FILA(['chispa', 'canica', 'nube', 'linde'], ['sedan', 'sedan', 'sedan', 'sedan'], G4, .7)),
    e('Deportivos', 'Linde Furia, Alar, Morlaco y Centella.', 'alta', FILA(['furia', 'alar', 'morlaco', 'centella'], ['deportivo', 'deportivo', 'deportivo', 'deportivo'], ['#1660c4', '#7e1420', '#d8741e', '#f0b51c'], .7)),
    e('Por detrás', 'Trasiego, Marqués, Voltio y Brisa: pilotos, matrícula, escapes y asientos del descapotable.', 'alta', FILA(['trasiego', 'marques', 'voltio', 'brisa'], SEIS, ['#6e1a22', '#1b2a44', '#f3f4f2', '#b71c26'], 2.5)),
    e('Altos y de trabajo', 'Cabra, Dehesa, Berrueco y Mula.', 'alta', FILA(['cabra', 'dehesa', 'berrueco', 'mula'], ['sedan', 'furgo', 'jeep', 'furgo'], ['#8a7a62', '#4a4e53', '#5c6650', '#a51f22'], .7)),
    e('Familiares y clásicos', 'Rondalla, Castizo 74, Recadera y Caracola.', 'alta', FILA(['rondalla', 'castizo', 'recadera', 'caracola'], ['furgo', 'sedan', 'furgo', 'furgo'], ['#4d6b7d', '#e7e0cc', '#e3b23a', '#3f8f8a'], .7)),
    e('Los de siempre, renovados', 'Sedán, taxi, patrulla y Rayo GT.', 'alta', FILA(['sedan', 'taxi', 'poli', 'deportivo'], ['sedan', 'taxi', 'poli', 'deportivo'], ['#a81e28', '#ffcc00', '#1d2b53', '#e9e6dc'], .7)),
    e('En calidad mínima', 'La misma forma con menos detalle.', 'minima', FILA(['nube', 'dehesa', 'centella', 'taxi'], ['sedan', 'furgo', 'deportivo', 'taxi'], ['#1d5fa8', '#c9ccce', '#c4161f', '#ffcc00'], .7)),
    e('Un choque', 'La chapa nueva también se abolla.', 'alta', FILA(['linde', 'castizo'], ['sedan', 'sedan'], ['#c9ccce', '#5a1c1e'], .7) + ` for (const c of cars.slice(-2)) { c.dentT = -9; dent(c, c.x + Math.sin(c.a) * 2.1 + .5, c.z + Math.cos(c.a) * 2.1, -Math.sin(c.a), -Math.cos(c.a), 26); } CAP.pinta(-440, 1.9, 109.5, -440, .7, 100, 32);`),
  ],
  datos: [],
  manual: [['Abre Probar misiones → Coches y conduce varios', 'Cada uno acelera, gira y se inclina distinto; el Centella pasa de 170 km/h y la Caracola se queda en unos 75.'], ['Pasea por la Gran Vía', 'El tráfico mezcla modelos y casi todos llevan colores normales; los deportivos caros se ven poco.'], ['Haz una curva cerrada con el Berrueco y luego con el Alar', 'El todoterreno levanta ruedas antes; el cupé, casi nunca.'], ['Entra en Autos Goya (calle de Goya)', 'Se venden los 20, y dentro hay expuestos un Alar y un Centella.'], ['Estrella uno contra una pared y llévalo al taller', 'Se abolla donde golpeas y vuelve a quedar nuevo.'], ['Conduce de noche', 'Los faros salen del morro de cada coche, no del aire.']],
};
