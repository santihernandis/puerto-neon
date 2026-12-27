import { dist, eur } from '../../nucleo/utiles.js';
import { crime, talkScene, toast } from '../../nucleo/eventos.js';
import { P, S, cars, wanted } from '../../nucleo/estado.js';
import { interiors } from '../../juego/interiores.js';
import { spawnCar } from '../../vehiculos/vehiculos.js';
import { mision } from '../../juego/encargos.js';
import { sub } from '../historia.js';
import { place, ring } from '../ayudas.js';
import { HEIST_EXIT, PLANS, heistAlarm, heistCut, memoryGame, newHeist, quiz } from '../golpe.js';
// cómo se pasa cada control según el plan: a lo bruto se fuerza, disfrazados se contesta y con sigilo se repite el código
function controlDelGolpe(p, abre, alarma) {
  const h = S.heist; if (h.plan === 'bruto' || interiors.banco.alarma) return null;
  if (p.tipo === 'tarjeta') return null; const va = ok => ok ? abre() : alarma('Os han descubierto');
  if (h.plan === 'disfraz') return p.tipo === 'clave' ? { label: 'Hablar con el vigilante', run: () => quiz(0, va) } : { label: 'Poner la mano de Remedios', run: () => { abre(); toast('Un guante con historia.\nNo preguntes'); } };
  return { label: 'Repetir el código', run: () => memoryGame((h.hacker === 'wifi' ? 3 : 4) - (S.arcs.anselmo > 2 ? 1 : 0), 1, ok => { va(ok); if (ok && p.tipo === 'mano') { interiors.banco.distrae(); toast('Una llamada falsa se lleva\nal vigilante de la antesala', 3); } }) };
}
const MINIMO = 30;      // kilos: con menos no ha merecido la pena
mision({ name: '10 · El golpe al Banco de España', duo: true, pay: 0, bank: true, brief: 'Es el día. El plan, el equipo y la huida son los que elegisteis en la pizarra. Ve con un arma y chaleco si puedes.',
  intro: [['nico', '¿Miedo?'], ['vera', 'Hambre. El miedo me viene luego, cuando ya ha salido todo bien.', 'ironia']],
  start(m) { if (!S.heist || !S.heist.plan) S.heist = Object.assign(newHeist(), { plan: 'bruto', hacker: 'wifi', driver: 'nadie', recon: [0, 1, 2], gear: true, car: 'deportivo' }); m.step = 0; m.target = place('banco'); m.got = 0; m.cap = 120; m.mia = m.suya = 0; const e = HEIST_EXIT; m.run = spawnCar(S.heist.driver === 'bruno' ? 'deportivo' : S.heist.car || 'deportivo', e.x, e.z, e.along, '#1d1b26'); m.run.keep = true; if (S.heist.driver === 'bruno') { m.run.t = Object.assign({}, m.run.t, { max: 50, acc: 27, hp: 320 }); m.run.hp = 320; } },
  text: m => ['Entra en el Banco de España (B)', `Baja a la cámara: ${interiors.banco.falta ? interiors.banco.falta() : ''}`, 'Taladra la puerta de la cámara, sin quemar la broca', `Llenad las bolsas (la tuya: ${m.got}/${m.cap} kg, ${eur(m.mia)} · ${S.hero ? 'Nico' : 'Vera'}: ${m.suya}/10 lingotes) y sal, por la puerta o por el montacargas del archivo${m.alarm ? '' : ` · ${Math.ceil(m.time)} s`}`, 'Sube al vehículo de huida, detrás del banco', wanted ? 'Despista a la policía' : 'Vuelve a la taberna (V)'][m.step],
  update(m, dt) {
    const h = S.heist, r = interiors.banco, pl = PLANS[h.plan];
    if (m.step === 0) { if (P.inside !== r) return; m.step = 1; r.oro.cobrada = true; m.cap = r.oro.cap; r.tarjeta = h.plan !== 'bruto'; r.golpe = { plan: h.plan, control: controlDelGolpe };
      if (h.plan === 'bruto') heistAlarm(m, '¡Todo el mundo al suelo!'); else if (h.plan === 'disfraz') talkScene([['vera', 'Monos, gorras y cara de lunes. Acuérdate de lo que vimos.'], ['nico', 'Y la tarjeta de la contrata, que abre medio banco.']]);
      else talkScene([[h.hacker, h.hacker === 'wifi' ? 'Inhibidor en marcha: las cámaras no os ven. Los vigilantes, sí. En cada control os canto el código.' : 'Yo cerré esta caja treinta años, hijos. Las cámaras, dormidas. De los vigilantes os escondéis vosotros.']]); return; }
    if (r.alarma && !m.alarm && m.step > 0 && m.step < 4) m.alarm = true;
    if (m.step === 1 && P.inside === r && r.piso(P.x, P.z) < -1 && P.z < -74) m.step = 2;
    if (m.step === 1 || m.step === 2 || m.step === 3) { if (P.inside !== r) { if (m.step < 3 || m.got < MINIMO) { ring.visible = false; return 'Has salido sin el botín'; } } }
    if (m.step === 2) { ring.visible = !r.abierta('camara'); ring.position.set(r.vault.x, r.piso(r.vault.x, r.vault.z) + .3, r.vault.z); if (r.abierta('camara')) { ring.visible = false; m.step = 3; m.time = h.hacker === 'maruja' ? 150 : 120; } return; }
    if (m.step === 3) { if (P.inside !== r) { m.step = 4; crime(m.alarm ? 85 : 25); sub('vera', m.alarm ? '¡Al coche! ¡Corre!' : 'Camina. No corras. Vale, corre un poco.'); return; }
      m.got = r.oro.lleva; m.mia = r.oro.valor; m.suya = r.oroP.cosas.length; m.valor = r.oro.valor + r.oroP.valor; if (!m.alarm) { m.time -= dt; if (m.time <= 0) heistAlarm(m, 'Se acabó el tiempo'); } return; }
    if (m.step === 4) { m.target = m.run; if (m.run.dead || !cars.includes(m.run)) { m.step = 5; sub('vera', 'Adiós al coche. ¡Improvisa!'); } else if (P.car === m.run) m.step = 5; else if (P.car && dist(P, m.run) > 60) m.step = 5; return; }
    if (m.step === 5) { m.target = wanted ? null : place('taberna'); if (!wanted && (P.inside ? P.inside.id === 'taberna' : dist(P, m.target) < 6)) { const gross = Math.round(m.valor * pl.k * (S.trust > 0 ? 1.1 : 1)), cut = Math.round(gross * heistCut() / 100); m.net = gross - cut; S.money += m.net; h.done = true; m.report = [['chata', `He contado dos veces: ${eur(gross)}. El equipo se lleva ${eur(cut)}.`], ['nico', `Quedan ${eur(m.net)}. Con esto ya se puede mirar un piso en Madrid. Pequeño.`]]; return true; } }
  }, end(m) { ring.visible = false; if (m.run) m.run.keep = false; },
  outro: m => [...m.report, ['vera', 'Entre los billetes venía esto: la escritura original del taller. A nombre de mi padre.', 'triste'], ['nico', 'Pues ya es tuyo.', 'alegre'], ['vera', 'Todavía no. Mientras ese hombre siga ahí arriba, no hay nada nuestro.', 'enfado']] });
