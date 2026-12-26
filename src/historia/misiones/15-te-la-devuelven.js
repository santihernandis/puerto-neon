import { enX, enZ } from '../../nucleo/plano.js';
import { toast } from '../../nucleo/eventos.js';
import { P, peds } from '../../nucleo/estado.js';
import { mision } from '../../juego/encargos.js';
import { endGang, gang, place } from '../ayudas.js';
const SITIOS_15 = () => { const t = place('taberna'); return [['Sol, por Paca', enX(8), enZ(-17)], ['la taberna', t.x + t.nx * 5, t.z + t.nz * 5], ['el Retiro, por Julián', 344, 26]]; };
mision({ name: '15 · Te la devuelven', duo: true, pay: 9000, brief: 'El Consorcio sabe quién subió a la azotea. No van a por vosotros: van a por la gente que os saluda por la calle.',
  intro: [['vera', 'Han ido a por Paca. A por la castañera, Nico.', 'enfado'], ['nico', '¿Está bien?', 'miedo'], ['vera', 'Les ha tirado las brasas. Pero hay más, y van por todo el barrio.'], ['nico', 'Entonces ya no es un trabajo.', 'enfado']],
  start(m) { m.i = 0; m.t = 300; m.thugs = []; }, text: m => `Defiende ${SITIOS_15()[Math.min(2, m.i)][0]} (${m.i}/3) · ${Math.ceil(m.t)} s`,
  update(m, dt) { m.t -= dt; const [n, x, z] = SITIOS_15()[m.i]; if (!m.on) { m.on = true; m.thugs = gang([[x - 5, z], [x + 5, z], [x, z + 5], [x - 3, z - 5]].slice(0, 3 + (m.i > 1))); toast('Van a por ' + n); } const k = m.thugs.find(k => !k.down); m.target = k || { x, z }; if (!k) { for (const q of m.thugs) q.keep = false; m.on = false; m.t += 25; if (++m.i > 2) return true; return; } if (m.t <= 0) return 'Han llegado antes que tú'; if (!P.dead && !peds.includes(k)) k.down = 1; },
  end: endGang, outro: [['chata', 'Me han quemado el toldo. Cuarenta años tenía ese toldo.', 'triste'], ['vera', 'Se acabó. ¿Dónde está esa mujer?', 'enfado'], ['nico', 'Mañana, en un avión. Con todos los suyos.', 'serio']] });
