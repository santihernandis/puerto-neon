import { P, cars } from '../../nucleo/estado.js';
import { Snd } from '../../motor/audio.js';
import { spawnCar } from '../../vehiculos/vehiculos.js';
import { mision } from '../../juego/encargos.js';
import { hoop } from '../ayudas.js';
const jetHome = () => cars.find(c => c.type === 'caza' && !c.dead);
mision({ name: '7 · Cielo caliente', duo: true, pay: 8000, brief: 'Una compradora paga una fortuna por un caza de la Base Fuerte Manzanares. Con eso se financia lo que viene. Con velocidad, joystick arriba para despegar.',
  intro: [['vera', 'Ambulancias, furgonetas, motos… Un caza no será tan distinto.'], ['nico', 'Es completamente distinto.', 'miedo'], ['vera', 'Pues sujétate completamente.', 'alegre']],
  start(m) { m.pts = [[440, 50, 60], [300, 70, -40], [110, 85, -60], [-90, 70, 20], [-330, 50, 130]]; m.i = 0; m.target = jetHome() || { x: 590, z: 118 }; },
  text: m => !P.car || P.car.type !== 'caza' ? 'Roba un caza en la base militar (este)' : m.i < 5 ? `Atraviesa los aros (${m.i}/5)` : 'Aterriza en el aeródromo de la Casa de Campo y detente',
  update(m) {
    if (!P.car || P.car.type !== 'caza') { const c = jetHome(); if (!c && !m.gone) { m.gone = 1; spawnCar('caza', 590, 130, Math.PI / 2, '#7d8791').keep = true; } m.target = c || { x: 590, z: 118 }; hoop.visible = false; return; }
    if (m.i < 5) { const [x, y, z] = m.pts[m.i]; m.target = { x, z }; hoop.visible = true; hoop.position.set(x, y, z); hoop.lookAt(P.x, P.y, P.z); if (Math.hypot(P.x - x, P.y - y, P.z - z) < 18) { m.i++; Snd.coin(); } }
    else { hoop.visible = false; m.target = { x: -520, z: 130 }; if (P.y < 1 && Math.abs(P.car.v) < 6 && Math.abs(P.x + 522) < 125 && Math.abs(P.z - 130) < 45) return true; }
  }, end() { hoop.visible = false; }, outro: [['nico', 'No siento las piernas.', 'miedo'], ['vera', 'Yo no siento culpa. Oye, Nico… mañana tengo que hacer una cosa sola. No me esperes.', 'triste']] });
