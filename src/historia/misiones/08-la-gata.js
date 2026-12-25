import { dist } from '../../nucleo/utiles.js';
import { crime, talkScene } from '../../nucleo/eventos.js';
import { P, S, wanted } from '../../nucleo/estado.js';
import { dressPlayer } from '../../juego/jugador.js';
import { mision } from '../../juego/encargos.js';
import { place } from '../ayudas.js';
mision({ name: '8 · La gata que se fue', duo: m => m.step === 2, pay: 1000, brief: 'Vera no contesta. La han visto entrar en la comisaría por su propio pie.',
  intro: [['chata', 'La vieron ayer hablando con la inspectora Robles. En la comisaría. Sin esposas.', 'serio'], ['nico', 'Tiene que haber una explicación.', 'sorpresa'], ['chata', 'Siempre la hay. Otra cosa es que guste.', 'triste']],
  start(m) { if (S.hero) { S.hero = 0; dressPlayer(); } S.veraGone = true; m.step = 0; m.target = place('poli'); }, text: m => ['Busca a Vera en la comisaría (P)', 'Ve al templo de Debod, al atardecer', wanted ? 'Despista a la policía con Vera' : ''][m.step],
  update(m) {
    if (m.step === 0 && (P.inside ? P.inside.id === 'poli' : dist(P, m.target) < 5)) { m.step = 1; m.target = { x: -580, z: -278.5 }; S.time = 20.4; talkScene([['robles', 'Nico Salcedo. Se ahorra usted un viaje.', 'ironia'], ['nico', '¿Dónde está Vera?', 'enfado'], ['robles', 'Se fue hace una hora. Me trajo unos contratos falsos y yo le ofrecí un trato: su nombre limpio a cambio del suyo. Dijo que lo pensaría en el templo.']]); }
    else if (m.step === 1 && !P.car && dist(P, m.target) < 9) { m.step = 2; m.target = null; talkScene([['vera', 'Desde aquí se ve la casa donde nací. Bueno, el hotel que han puesto encima.', 'triste'], ['nico', '¿Me has vendido?', 'enfado'], ['vera', 'Fui a venderte. Llevaba la frase preparada. Y no me salió.', 'triste'], ['nico', '¿Por qué fuiste?', 'triste'], ['vera', 'Porque estoy cansada de perder cosas y pensé que esta vez, por lo menos, elegiría yo cuál.', 'cansado'], { choice: [['Te creo. Seguimos', () => { S.trust = 1; return [['vera', 'No me lo merezco. Te lo voy a deber hasta que me lo merezca.', 'triste']]; }], ['No te lo perdono, pero te necesito', () => { S.trust = -1; return [['vera', 'Es justo. Trabajo es trabajo.', 'triste']]; }]] }, ['vera', 'Una cosa más: me han seguido.', 'miedo']], () => { S.veraGone = false; crime(62); }); }
    else if (m.step === 2 && !S.veraGone && !wanted) return true;
  }, end(m) { S.veraGone = false; }, outro: [['vera', 'Robles es honrada. Si un día le damos a El Marqués envuelto, no mirará quién hizo el lazo.'], ['nico', 'Entonces hay que vaciarle la caja primero.']] });
