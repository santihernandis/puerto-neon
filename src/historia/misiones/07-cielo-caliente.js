import { P } from '../../nucleo/estado.js';
import { Snd } from '../../motor/audio.js';
import { spawnCar } from '../../vehiculos/vehiculos.js';
import { delMapa } from '../../vehiculos/olvido.js';
import { mision } from '../../juego/encargos.js';
import { hoop } from '../ayudas.js';
const jetHome = () => delMapa('caza');
mision({ name: '7 · Cielo caliente', duo: true, pay: 8000, brief: 'Una compradora paga una fortuna por un caza de la Base Fuerte Manzanares. Con eso se financia lo que viene. Con velocidad, joystick arriba para despegar.',
  intro: [['vera', 'Ambulancias, furgonetas, motos… Un caza no será tan distinto.'], ['nico', 'Es completamente distinto.', 'miedo'], ['vera', 'Pues sujétate completamente.', 'alegre']],
  start(m) { m.pts = [[488, 50, 60.5], [300, 70, -40], [-7, 85, -119.5], [-307, 70, 0.5], [-667, 50, 165.5]]; m.i = 0; m.target = jetHome() || { x: 647.75, z: 118.5 }; },
  text: m => !P.car || P.car.type !== 'caza' ? 'Roba un caza en la base militar (este)' : m.i < 5 ? `Atraviesa los aros (${m.i}/5)` : 'Aterriza en el aeródromo de la Casa de Campo y detente',
  update(m) {
    if (!P.car || P.car.type !== 'caza') { const c = jetHome(); if (!c && !m.gone) { m.gone = 1; spawnCar('caza', 647.75, 130.5, Math.PI / 2, '#7d8791').keep = true; } m.target = c || { x: 647.75, z: 118.5 }; hoop.visible = false; return; }
    if (m.i < 5) { const [x, y, z] = m.pts[m.i]; m.target = { x, z }; hoop.visible = true; hoop.position.set(x, y, z); hoop.lookAt(P.x, P.y, P.z); if (Math.hypot(P.x - x, P.y - y, P.z - z) < 18) { m.i++; Snd.coin(); } }
    else { hoop.visible = false; m.target = { x: -864.25, z: 165.5 }; if (P.y < 1 && Math.abs(P.car.v) < 6 && Math.abs(P.x + 866) < 125 && Math.abs(P.z - 165) < 45) return true; }
  }, end() { hoop.visible = false; }, outro: [['nico', 'No siento las piernas.', 'miedo'], ['vera', 'Yo no siento culpa. Oye, Nico… mañana tengo que hacer una cosa sola. No me esperes.', 'triste']] });
