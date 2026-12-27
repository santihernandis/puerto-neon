/* Sin un solo ruido: el plano de la mesa de los socios, los gastos del director y su firma, y fuera. Se puede hacer en cualquier orden. */
import { talkScene, toast } from '../../nucleo/eventos.js';
import { P } from '../../nucleo/estado.js';
import { interiors } from '../../juego/interiores.js';
import { Snd } from '../../motor/audio.js';
import { mision } from '../../juego/encargos.js';
import { place, ring } from '../ayudas.js';
import { salaDe } from '../../juego/banco_plano.js';
import { MF } from '../../juego/banco/privados_mafia.js';
const PRUEBAS_M = [['El plano que miran en la sala privada 1', [-1, 1.2]], ['Los gastos del director, en jefatura', [-25.2, -15.5]], ['La confesión del director, en su despacho', [-24, -28]]];
mision({ act: 'EPÍLOGO · El oro no duerme', name: '18 · Horario de oficina', pay: 12000, brief: 'El dinero del Consorcio sigue en el Banco de España. Hacen falta tres pruebas y que nadie sepa que has estado. Si salta la alarma, se acabó.',
  intro: [['robles', 'La torre cayó. Las cuentas, no. Están en el Banco de España, y el director las cuida como a un hijo.', 'serio'], ['nico', '¿Y una orden de registro?', 'duda'], ['robles', 'La firma un juez que tiene allí una caja. Tráigame el plano de los socios, los gastos del director y que él hable.', 'enfado'], ['nico', 'Tres recados. En horario de oficina.', 'ironia'], ['robles', 'Agachado y sin ruido. Si suena una alarma, yo no le conozco.', 'serio']],
  start(m) { m.tiene = [false, false, false]; m.target = place('banco'); m.dentro = false; m.avisa = 0; },
  text(m) { if (!m.dentro) return 'Entra en el Banco de España (B)'; const f = PRUEBAS_M.filter((c, i) => !m.tiene[i]); return f.length ? `Sin que salte la alarma (${3 - f.length}/3): ${f[0][0].toLowerCase()}` : 'Sal sin que nadie te vea: puerta, o pasadizo y montacargas'; },
  update(m) {
    const r = interiors.banco; if (P.inside !== r) { ring.visible = false; if (!m.dentro) return; if (m.tiene.every(Boolean)) return true; m.dentro = false; m.tiene.fill(false); toast('Has salido sin las tres pruebas.\nToca empezar otra vez', 3); return; }
    if (!m.dentro) { m.dentro = true; r.tarjeta = false; talkScene([['robles', 'Hay una tarjeta en la mesa del gestor. Los becarios saben más que nadie: mire sus pantallas.', 'serio']]); return; }
    if (r.alarma) return 'Ha saltado la alarma';
    const s = salaDe(P.x - r.ox, P.z), da = [MF.plano, !!r.trapos, !!r.chantaje];
    da.forEach((v, i) => { if (v && !m.tiene[i]) { m.tiene[i] = true; Snd.coin(); toast(['Plano fotografiado', 'Gastos en el bolsillo', 'El director ha hablado.\nY no ha parado'][i], 2.5); } });
    const i = m.tiene.indexOf(false), q = i < 0 ? null : PRUEBAS_M[i][1]; ring.visible = !!q && !!s; if (q) ring.position.set(r.ox + q[0], r.piso(r.ox + q[0], q[1]) + .3, q[1]);
  },
  end() { ring.visible = false; },
  outro: [['robles', 'Catorce mil euros en una grapadora de oro. Lo demás es peor.', 'enfado'], ['nico', '¿Con esto los encierra?', 'duda'], ['robles', 'Con esto les cierro la cuenta. Pero queda una cosa ahí abajo que no está en ningún papel.', 'serio']] });
