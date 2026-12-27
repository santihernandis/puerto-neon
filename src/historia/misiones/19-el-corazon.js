/* El último viaje a la cámara: se baja como se quiera, se saca la joya del Astrolabio y, al cogerla, el banco se cierra. Solo queda el montacargas. */
import { dist } from '../../nucleo/utiles.js';
import { talkScene, toast } from '../../nucleo/eventos.js';
import { P, S, wanted } from '../../nucleo/estado.js';
import { interiors } from '../../juego/interiores.js';
import { mision } from '../../juego/encargos.js';
import { sub } from '../historia.js';
import { bar, place, ring } from '../ayudas.js';
import { BOTE, asaltaBanco } from '../../juego/banco/asalto.js';
const JOYA = 'El Corazón de Neón', tieneJoya = r => !!r.oro && r.oro.cosas.some(c => c.n === JOYA);
mision({ name: '19 · El Corazón de Neón', pay: 25000, brief: 'La joya que dio nombre al barrio está en la Cámara del Oro, dentro de una máquina. Llegar es difícil. Salir, bastante más.',
  intro: [['chata', 'Mi abuela decía que el barrio tenía corazón. Y que un día vinieron unos señores y lo guardaron en un banco.', 'triste'], ['vera', '¿Es una forma de hablar?', 'duda'], ['chata', 'Es un rubí como un puño, hija. Dentro de una esfera con cuerda.', 'serio'], ['nico', 'Y la llave la tendrá alguien muy despierto.', 'ironia'], ['chata', 'Ese duerme sobre el oro. Lleva así desde que lo contrataron.', 'alegre']],
  start(m) { m.step = 0; m.t = 0; m.target = place('banco'); },
  text: m => ['Entra en el Banco de España (B)', 'Baja a la Cámara del Oro. Las armas y los chalecos están en la armería', 'Quítale la llave al dormido, da cuerda al Astrolabio y coge el Corazón', `¡Han cerrado el banco! Sal por el montacargas del archivo · ${Math.max(0, Math.ceil(m.t))} s`, wanted ? 'Despista a la policía' : 'Lleva el Corazón a la taberna (V)'][m.step],
  update(m, dt) {
    const r = interiors.banco, dentro = P.inside === r;
    if (m.step === 0) { if (!dentro) return; m.step = 1; delete r.tomado.corazon_oro; r.oro.cobrada = false; talkScene([['vera', 'Yo vigilo la calle. Tú baja. Y si oyes una sirena, no soy yo.', 'ironia']]); return; }
    if (m.step < 4 && !dentro) { ring.visible = false; bar(null); return m.step === 3 && m.joya ? (m.step = 4, sub('vera', 'Lo tienes. ¡Lo tienes! Corre a la taberna.'), undefined) : 'Has salido sin el Corazón'; }
    if (m.step === 1) { if (r.abierta('camara') && P.z < -88) m.step = 2; return; }
    if (m.step === 2) { if (!tieneJoya(r)) return; m.joya = true; m.step = 3; m.t = 100; asaltaBanco(r); sub('vera', '¡Han bajado las persianas! ¡El montacargas, en el archivo!'); return; }
    if (m.step === 3) { m.t -= dt; bar(m.t / 100); ring.visible = true; ring.position.set(r.ox + BOTE[0], r.piso(r.ox + BOTE[0], BOTE[1]) + .3, BOTE[1]); if (m.t <= 0) { toast('El montacargas se ha bloqueado'); return 'Demasiado tarde'; } return; }
    m.target = wanted ? null : place('taberna'); if (!wanted && (P.inside ? P.inside.id === 'taberna' : dist(P, m.target) < 6)) { S.corazon = true; return true; }
  }, end() { bar(null); ring.visible = false; },
  outro: [['chata', 'Míralo. Todavía late.', 'triste'], ['vera', 'Eso es el fluorescente, Chata.', 'ironia'], ['chata', 'Tú déjame a mí. Late.', 'alegre'], ['nico', 'Pues ahí se queda. Encima de la barra, donde lo vea todo el mundo.', 'orgullo']] });
