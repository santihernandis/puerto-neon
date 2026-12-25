import { dist } from '../../nucleo/utiles.js';
import { P, cars } from '../../nucleo/estado.js';
import { edgeBy } from '../../mundo/madrid.js';
import { spawnCar } from '../../vehiculos/vehiculos.js';
import { laneAt } from '../../vehiculos/trafico.js';
import { mision } from '../../juego/encargos.js';
mision({ act: 'ACTO II · El Marqués', name: '5 · Papeles mojados', duo: true, pay: 2500, brief: 'Un furgón blindado de El Marqués circula por el centro con sus contratos. Hay que reventarlo y recoger la documentación.',
  intro: [['vera', 'Los contratos falsos viajan en un furgón blindado. Si está la firma de mi padre, está todo.'], ['nico', '¿Cómo lo abrimos?'], ['vera', 'Sin sutileza.', 'orgullo']],
  start(m) { const e = edgeBy('NEP', 'ATO'), p = laneAt(e, 1, 40); m.car = spawnCar('blindado', p.x, p.z, Math.atan2(e.dx, e.dz)); m.car.driver = 'npc'; m.car.keep = true; m.car.ai = { e, dir: 1, q: [], stuck: 0 }; m.target = m.car; }, text: m => m.cash ? 'Recoge los documentos' : 'Destruye el furgón blindado',
  update(m) { if (!m.cash && (m.car.dead || !cars.includes(m.car))) { m.cash = { x: m.car.x, z: m.car.z }; m.target = m.cash; } if (m.cash && dist(P, m.cash) < 5) return true; },
  outro: [['vera', 'Aquí está. La firma de mi padre, fechada tres semanas después de su entierro.', 'triste'], ['nico', 'Lo siento.', 'triste'], ['vera', 'No lo sientas. Mira la siguiente hoja: la taberna de La Chata. Vienen mañana.', 'enfado']] });
