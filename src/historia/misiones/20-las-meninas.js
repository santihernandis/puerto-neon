/* Inés Quiroga espera en la sala de Las Meninas. Encargo y reconocimiento de las tres bajadas al sótano del museo. */
import { dist } from '../../nucleo/utiles.js';
import { talkScene, toast } from '../../nucleo/eventos.js';
import { SITIOS_M } from '../../contenido/museo.js';
import { P, S, peds, wanted } from '../../nucleo/estado.js';
import { interiors } from '../../juego/interiores.js';
import { makeNPC } from '../../personajes/peatones.js';
import { mision } from '../../juego/encargos.js';
import { sub } from '../historia.js';
import { place, ring } from '../ayudas.js';
import { OX_M } from '../../juego/museo/plano.js';

const TRES_BAJADAS = [
  ['escalera_baja', 'nico', 'Escalera ancha, abajo reja y tarjeta. Es por donde bajan las visitas.'],
  ['trampilla_rest', 'vera', 'Una trampilla en el taller. Madera vieja y ni un candado. Aquí nadie mira al suelo.'],
  ['montacargas_baja', 'nico', 'Montacargas de obra. Cabe un cuadro grande. O una mala idea.'],
];
const CITA = [
  ['ines', 'No se gire. Mire el cuadro, como todo el mundo.', 'serio'],
  ['nico', 'Llevo un rato. El del fondo o entra o se va, no me aclaro.', 'ironia'],
  ['ines', 'Casi cuatro siglos y nadie se aclara. Me llamo Inés Quiroga. Trabajo para el gobierno, en una oficina que no sale en el directorio.'],
  ['vera', 'Pues nosotros en una taberna que sí sale.', 'ironia'],
  ['ines', 'Debajo de este suelo hay una cámara. Dentro, cuarenta años de conversaciones grabadas sin permiso. Jueces, periodistas, vecinos. Medio Madrid.', 'serio'],
  ['nico', '¿Y quiere que lo robemos?', 'duda'],
  ['ines', 'Quiero que arda. Si alguien lo saca, lo usa. Siempre lo usan.', 'enfado'],
  ['vera', '¿Y usted sale en esas cintas?', 'duda'],
  ['ines', 'Mire las tres bajadas y hablamos. La escalera, el taller y el montacargas.', 'serio'],
];
const visitada = (m, k) => m.vistas.includes(k);

mision({ name: '20 · La mujer de Las Meninas', act: 'ACTO V · Lo que guarda el Prado', pay: 4000, brief: 'Una mujer ha preguntado por vosotros en la taberna. No ha dejado nombre, solo un sitio: el Prado, delante de Las Meninas.',
  intro: [['chata', 'Ha venido una señora. Zapato plano, agua del grifo y pagó con el importe justo.', 'duda'], ['vera', 'Hacienda.', 'ironia'], ['chata', 'Peor. Ha dicho «por favor». Os espera en el Prado, donde el cuadro ese de la niña.', 'serio']],
  start(m) { m.step = 0; m.vistas = []; m.target = place('prado'); },
  text: m => [P.inside === interiors.prado ? 'Siéntate junto a la mujer, frente a Las Meninas' : 'Entra en el Museo del Prado',
    `Mira las tres bajadas al sótano (${m.vistas.length}/3): escalera de la rotonda, trampilla del taller y montacargas del almacén`, 'Vuelve a la taberna (V)'][m.step],
  update(m) {
    const r = interiors.prado, dentro = P.inside === r;
    if (m.step < 2) {
      m.target = dentro ? null : place('prado');
      if (!dentro) { ring.visible = false; return; }
    }
    if (m.step === 0) {
      if (!m.ines || !peds.includes(m.ines)) {
        const [x, z] = SITIOS_M.banco_meninas, k = m.ines = makeNPC(OX_M + x + .1, z - 1.7, '#4b5a52', '#23282a', { id: 'ines' });
        Object.assign(k, { room: r, keep: true, fijo: true, a: Math.PI / 2, f: { r: [[x + .1, z - 1.7, Math.PI / 2, 'relajado', 99]] }, i: 0, t: 99, loop: [{ x: k.x, z: k.z }], k: 0, walk: 1 }); peds.push(k);
      }
      ring.visible = true; ring.position.set(OX_M + SITIOS_M.banco_meninas[0], .1, 0);
      if (dist(P, m.ines) < 2.6) { m.step = 1; talkScene(CITA); }
      return;
    }
    if (m.step === 1) {
      let cerca = null, d = 1e9;
      for (const [k, quien, dice] of TRES_BAJADAS) {
        if (visitada(m, k)) continue;
        const [x, z] = SITIOS_M[k], q = Math.hypot(P.x - OX_M - x, P.z - z);
        if (q < 2.9) { m.vistas.push(k); sub(quien, dice); toast(`Bajada apuntada (${m.vistas.length}/3)`); }
        else if (q < d) { d = q; cerca = [x, z]; }
      }
      if (m.vistas.length === 3) { m.step = 2; ring.visible = false; return; }
      ring.visible = !!cerca; if (cerca) ring.position.set(OX_M + cerca[0], .1, cerca[1]);
      return;
    }
    m.target = wanted ? null : place('taberna');
    if (!wanted && (P.inside ? P.inside.id === 'taberna' : dist(P, m.target) < 6)) { S.prado = Math.max(S.prado || 0, 1); return true; }
  },
  end(m) { ring.visible = false; if (m.ines) m.ines.keep = false; },
  outro: [['wifi', 'Una cámara bajo un museo. Con puerta redonda, láseres y gas. ¿Y nos paga el gobierno?', 'alegre'], ['nico', 'Una señora que dice que es el gobierno.', 'duda'], ['vera', 'No ha contestado a lo mío. Cuando le he preguntado si sale en las cintas.', 'serio'], ['chata', 'Pues ya ha contestado, hija.', 'ironia']] });
