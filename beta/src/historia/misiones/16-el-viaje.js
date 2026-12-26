import { dist } from '../../nucleo/utiles.js';
import { talkScene, toast } from '../../nucleo/eventos.js';
import { P, peds, wanted } from '../../nucleo/estado.js';
import { scene } from '../../motor/escena.js';
import { CX, N1, TERMI } from '../../mundo/terminal.js';
import { Snd } from '../../motor/audio.js';
import { makeNPC } from '../../personajes/peatones.js';
import { mision } from '../../juego/encargos.js';
import { bubble } from '../../personajes/gestos.js';
mision({ name: '16 · El viaje', pay: 5000, brief: 'Toda la cúpula del Consorcio vuela desde Villaviento por la puerta cuatro. Hace falta una tarjeta de embarque y no llamar la atención: el arco pita con las armas en la mano.',
  intro: [['vera', 'Salen de la puerta cuatro. Doce directivos y ella. Celebran que han comprado el barrio.', 'enfado'], ['nico', 'No lo han comprado.'], ['vera', 'Por eso lo celebran fuera.', 'ironia'], ['nico', 'Me llevo el avión, entonces.', 'orgullo'], ['vera', '¿Y dónde lo vas a aparcar?', 'duda']],
  start(m) { m.step = 0; const k = m.k = makeNPC(CX - 8, -159.6, '#23232e', '#1d1b26', { v: 3 }); Object.assign(k, { y: N1, keep: true, fijo: true, loop: [{ x: k.x, z: k.z }], k: 0, walk: 0, pose: 'llama', guion(p) { p.speed = 0; p.pose = 'llama'; } }); peds.push(k); m.target = k; },
  text: m => m.step ? 'Pasa el control y ve a la puerta 4 sin que salte la alarma' : 'Aeropuerto, planta de salidas: quítale la tarjeta al directivo del teléfono',
  update(m) {
    if (!m.step) { if (m.k.down) return 'Era un robo, no un funeral'; m.target = m.k; if (!P.inside && !P.car && dist(P, m.k) < 1.5 && Math.abs(P.y - N1) < 1) { m.step = 1; const g = TERMI.pasarelas[3].puerta; m.target = { x: g[0], z: g[1] + 4 }; Snd.coin(); toast('Tarjeta de embarque: asiento 1A'); bubble(m.k, 'Sí, sí, ya embarco. Doce trajes y una corona.', ''); } return; }
    if (wanted) return 'Ha saltado la alarma'; if (!m.done && dist(P, m.target) < 6 && Math.abs(P.y - N1) < 1.2) { m.done = true; talkScene([['regina', 'Cuando volvamos, no quiero ver esa taberna. Ni ese barrio. Ni a esa gente.', 'orgullo'], ['nico', 'Asiento uno A. Qué casualidad.', 'ironia']], () => { m.over = true; }); } if (m.over) return true;
  }, end(m) { const i = peds.indexOf(m.k); if (i >= 0) peds.splice(i, 1); scene.remove(m.k.mesh); }, outro: [['vera', 'Me ha dicho Robles que la torre está vacía. Hoy fumigan.', 'serio'], ['nico', '¿Fumigan de verdad?', 'duda'], ['vera', 'Ahora sí.', 'alegre']] });
