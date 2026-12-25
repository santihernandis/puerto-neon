import { dist } from '../../nucleo/utiles.js';
import { toast } from '../../nucleo/eventos.js';
import { P } from '../../nucleo/estado.js';
import { edgeBy, edgePt } from '../../mundo/madrid.js';
import { mision } from '../../juego/encargos.js';
import { endGang, gang, place } from '../ayudas.js';
mision({ name: '6 · El desahucio', duo: true, pay: 3000, brief: 'Los matones de El Marqués van a vaciar la taberna por las malas. No lo permitas.',
  intro: [['chata', 'Cuarenta años abriendo a las siete. No me saca nadie con un papel falso.', 'enfado'], ['vera', 'Métase detrás de la barra.', 'serio'], ['chata', 'Hija, yo la escopeta la guardo detrás de la barra.', 'orgullo']],
  start(m) { m.wave = 0; m.home = place('taberna'); m.target = m.home; }, text: m => m.wave ? `Defiende la taberna · oleada ${m.wave}/3 · quedan ${m.thugs.filter(k => !k.down).length}` : 'Ve a la taberna (V)',
  update(m) { const d = P.inside ? 0 : dist(P, m.home); if (!m.wave) { if (d > 14) return; } else if (d > 95) return 'Has abandonado la taberna';
    if (!m.wave || m.thugs.every(k => k.down)) { if (m.wave === 3) return true; m.wave++; const e = edgeBy('TIR', 'LAV'), old = m.thugs || []; m.thugs = gang(Array.from({ length: 2 + m.wave }, (_, i) => { const p = edgePt(e, i % 2 ? 6 : e.len - 6, (i - 2) * 1.6); return [p.x, p.z]; })); m.old = (m.old || []).concat(old); toast(`¡Vienen! Oleada ${m.wave}/3`); } m.target = m.thugs.find(k => !k.down) || m.home; }, end: endGang,
  outro: [['chata', 'Invita la casa. Pero los cristales los barréis vosotros.', 'alegre'], ['nico', 'Volverá con más gente.'], ['chata', 'Entonces habrá que darle donde le duele. Ese hombre guarda todo su dinero en un solo sitio.', 'enfado']] });
