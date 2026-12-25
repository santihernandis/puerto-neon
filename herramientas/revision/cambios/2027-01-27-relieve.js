/* Relieve de Madrid con cotas reales; acantilados y playas en la costa. */
const v = (titulo, mira, hora, args, calidad, foco) => ({ titulo, mira, calidad: calidad || 'media', compresion: .4, foco: foco || [50, 50], codigo: `CAP.limpia(); S.time = ${hora}; P.mesh.visible = false; CAP.pinta(${args});` });
module.exports = {
  titulo: 'Madrid ya no es plana: cuestas, acantilados y playas',
  resumen: ['Las cotas salen de un modelo de elevación abierto, leído en el sitio real de cada cruce, y se reducen casi igual que el mapa.', 'El punto más bajo es la playa del sur, a menos de un metro sobre el agua. El norte y el este quedan a unos 20-25 m, con acantilado, arena y cuatro escaleras.', 'Las casas mantienen sus plantas a nivel; solo el bajo se adapta a la cuesta. Plazas y monumentos siguen llanos.'],
  escenas: [
    v('Costa norte', 'Acantilado de roca, pretil arriba, arena al pie y una escalera.', 12, '560,34,-380, 420,8,-200, 55'),
    v('Al pie del acantilado', 'Antes aquí era todo mar.', 12, '120,8,-385, 60,12,-335, 55'),
    v('Oeste: Palacio y puente', 'La ciudad baja hacia el río, que aquí es el mar.', 12, '-440,20,-120, -330,4,-20, 55'),
    v('Playa del sur', 'El punto más bajo: la calle baja hasta la arena.', 12, '20,20,350, 40,2,270, 55'),
    v('Alfonso XII hacia Atocha', 'La cuesta más fuerte de la ciudad. Mira la calzada y los bajos de las casas.', 12, '273,5,135, 222,2,212, 55'),
    v('Calle de Toledo de noche', 'Baja hacia la puerta. Las farolas alumbran igual que antes.', 22.5, '-117,5,146, -150,2,220, 55'),
    v('Ribera de Curtidores, calidad mínima', 'El mismo relieve en los móviles modestos.', 12, '-58,4,150, -60,1,230, 55', 'minima'),
    v('El Retiro', 'Debe verse igual: el estanque y su entorno son llanos.', 12, '344,3,20, 344,0,-20, 55'),
  ],
  datos: [
    { titulo: 'Altura en el juego y cota real', mira: 'Metros del juego (metros sobre el mar en Madrid, aproximados).', codigo: "if (typeof alturaDe !== 'function' || typeof COTAS === 'undefined') return 'Todo a 0 m'; return [['Goya','GOY'],['Tribunal','TRI'],['Sol','SOL'],['Cibeles','CIB'],['La Latina','LAT'],['Plaza de España','ESP'],['Atocha','ATO'],['Embajadores','EMB']].map(([n,k]) => n + ' ' + alturaDe(NODES[k].x, NODES[k].z).toFixed(1) + ' m (' + COTAS[k].toFixed(0) + ')').join(' · ')" },
  ],
  manual: [['Baja por la escalera del norte, cerca de Bilbao', 'Llegas a la arena y puedes volver a subir'], ['Salta el pretil', 'Caes de verdad y te haces mucho daño'], ['Conduce de Atocha a la Puerta de Alcalá y vuelve', 'Subiendo cuesta más y bajando te lanzas; el coche se inclina con la calle'], ['Vuela en helicóptero desde la ciudad hacia el mar', 'Conserva la altura al pasar el borde'], ['Cruza los dos puentes', 'Uno baja al aeródromo y el otro a la base sin escalones']],
};
