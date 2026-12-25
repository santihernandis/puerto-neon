import { dist } from '../../nucleo/utiles.js';
import { toast } from '../../nucleo/eventos.js';
import { P } from '../../nucleo/estado.js';
import { Snd } from '../../motor/audio.js';
import { mision } from '../../juego/encargos.js';
mision({ act: 'ACTO I · Los que llegan', name: '1 · El paquete', pay: 300, brief: 'La Chata lleva cuarenta años tras la barra de su taberna de Lavapiés. Sabe quién entra, quién sale y quién debe dinero.',
  intro: [['chata', 'Así que tú eres Nico. Traes una maleta, dos deudas y cara de no haber cenado.'], ['nico', 'La maleta es prestada.', 'ironia'], ['chata', 'Me gusta. Hay un paquete junto a la estatua del oso, en Sol. Llévalo al palacio de cristal del Retiro.', 'orgullo'], ['nico', '¿Qué lleva dentro?'], ['chata', 'Lleva dentro que no preguntes.', 'serio']],
  start(m) { m.step = 0; m.target = { x: -142, z: -41.5 }; }, text: m => m.step ? 'Entrega el paquete en el palacio de cristal del Retiro' : 'Recoge el paquete en la Puerta del Sol',
  update(m) { if (!P.inside && dist(P, m.target) < (m.step ? 9 : 4)) { if (!m.step) { m.step = 1; m.target = { x: 344, z: 96 }; toast('Paquete recogido'); Snd.coin(); } else return true; } },
  outro: [['chata', 'Puntual y callado. Pasa por la taberna cuando quieras: hay plato y, a veces, faena.', 'calido']] });
