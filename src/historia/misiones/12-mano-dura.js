import { P } from '../../nucleo/estado.js';
import { spawnCar } from '../../vehiculos/vehiculos.js';
import { delMapa } from '../../vehiculos/olvido.js';
import { mision } from '../../juego/encargos.js';
mision({ act: 'EPÍLOGO', name: '12 · Mano dura', duo: true, pay: 9000, brief: 'Quedan coches de la inmobiliaria por toda la ciudad. Consigue un tanque y convierte ocho vehículos en chatarra en dos minutos y medio.', intro: [['vera', 'Siempre he querido conducir uno.'], ['nico', 'Eso me temía.', 'cansado']],
  start(m) { m.t = 150; m.n = 0; m.target = delMapa('tanque') || { x: 625.75, z: -3.5 }; }, text: m => m.on ? `Destruye vehículos: ${m.n}/8 · ${Math.ceil(m.t)} s` : 'Roba un tanque en la base militar',
  update(m, dt) { if (!m.on) { if (P.car && P.car.type === 'tanque') { m.on = true; m.target = null; } else { const c = delMapa('tanque'); if (!c && !m.gone) { m.gone = 1; spawnCar('tanque', 625.75, -3.5, 0, '#5f6b45'); } m.target = c || { x: 625.75, z: -3.5 }; } return; } m.t -= dt; if (m.n >= 8) return true; if (m.t <= 0) return 'Se acabó el tiempo'; }, wreck(m) { if (m.on) m.n++; }, outro: [['vera', '¿Podemos quedárnoslo?', 'alegre'], ['nico', 'No cabe en el taller.'], ['vera', 'De momento.', 'alegre']] });
