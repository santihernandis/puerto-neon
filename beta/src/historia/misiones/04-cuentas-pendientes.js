import { S } from '../../nucleo/estado.js';
import { edgeBy, edgePt } from '../../mundo/madrid.js';
import { mision } from '../../juego/encargos.js';
import { endGang, gang } from '../ayudas.js';
mision({ name: '4 · Cuentas pendientes', duo: true, pay: 1500, brief: 'Los Cangrejos cobran «protección» a los puestos del Rastro. La Chata está harta. Lleva un arma.',
  intro: [['chata', 'El Cangrejo le ha volcado el puesto a la Tere. Era de aquí, de este barrio, y ahora nos cobra por respirar.', 'enfado'], ['vera', '¿Quieres que hablemos con él?'], ['chata', 'Quiero que os escuche.', 'enfado']],
  start(m) { const e = edgeBy('CAS', 'RTO'); m.thugs = gang([.35, .45, .55, .65, .75].map((f, i) => { const p = edgePt(e, e.len * f, i % 2 ? .8 : -.8); return [p.x, p.z]; })); m.target = m.thugs[0]; }, text: m => `Derrota a Los Cangrejos en el Rastro (${m.thugs.filter(k => k.down).length}/${m.thugs.length})`,
  update(m) { const a = m.thugs.find(k => !k.down); if (!a) return true; m.target = a; }, end: endGang,
  outro: [['cangrejo', '¡Vale, vale! ¡Que me rindo!', 'miedo'], ['vera', '¿Para quién cobras?'], ['cangrejo', 'Para El Marqués. Compra las deudas, espanta a los vecinos y luego los edificios le salen a precio de saldo. A mi madre también la echó.', 'triste'], { choice: [['Vete. Y no vuelvas a cobrar aquí', () => { S.cangrejoLibre = true; return [['cangrejo', 'Te debo una. Y yo las deudas las pago.', 'calido']]; }], ['Vacía los bolsillos primero (+1500 €)', () => { S.cangrejoLibre = false; S.money += 1500; return [['cangrejo', 'Quédatelo. Me acordaré de tu cara.', 'enfado']]; }]] }] });
