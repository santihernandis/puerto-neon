/* Qué hace quien conduce cuando le das un golpe: pararse a gritarte, ir a por ti o salir huyendo. */
import { angDiff, clamp, dist, pick, rand } from '../nucleo/utiles.js';
import { avisa, maybeCrime } from '../nucleo/eventos.js';
import { P, T, peds } from '../nucleo/estado.js';
import { nearestEdge } from '../mundo/madrid.js';
import { Snd } from '../motor/audio.js';
import { abre } from './puertas.js';
import { vira } from './dinamica.js';
import { collide } from '../motor/colisiones.js';
import { PED_COLORS, makeNPC } from '../personajes/peatones.js';
import { bubble, genio, pelear } from '../personajes/gestos.js';
const VOCES = {
  grita: ['¡Pero tú dónde miras!', '¡Que está recién pagado!', '¡El intermitente, artista!', '¡Me has dado, alma de cántaro!', '¡Esto lo paga tu seguro!', '¡A ver si aprendemos a frenar!'],
  furia: ['¡Ahora te enteras tú!', '¡A mí no me das dos veces!', '¡Ven aquí, valiente!', '¡Te voy a dejar sin parachoques!'],
  huye: ['¡Está loco, está loco!', '¡Socorro, que me mata!', '¡Fuera, fuera, fuera!', '¡Llevaos el coche, pero no a mí!'],
};
// el bocadillo sale del coche, que es donde está quien habla
const vocea = (c, que, cls) => { if (c.mesh.visible && dist(c, P) < 45) bubble(c.voz || (c.voz = { mesh: c.mesh, alto: 2.15 }), pick(VOCES[que]), cls); };
const TEMPLE = { miedoso: 0, simpatico: 0, borde: .07, chulo: .26, valiente: .1 };
const quien = c => c.ai.gen || (c.ai.gen = pick(['miedoso', 'miedoso', 'simpatico', 'simpatico', 'simpatico', 'borde', 'borde', 'chulo', 'valiente']));
function modo(c, m, t) { const a = c.ai; if (a.modo === m) { a.mt = Math.max(a.mt, t); return; } a.modo = m; a.mt = t; a.quieto = 0; vocea(c, m, m === 'huye' ? 'miedo' : 'ira'); if (m !== 'huye') Snd.horn(); }
function golpeado(c, cierre) {
  const a = c.ai; if (!a || c.driver !== 'npc' || cierre < 2 || T - (a.ult || -9) < .5) return; a.golpes = T - (a.ult || -99) < 16 ? (a.golpes || 0) + 1 : 1; a.ult = T; const g = quien(c), r = Math.random();
  if (a.modo === 'furia') { a.mt = Math.max(a.mt, 8); return; }
  if (a.golpes >= 3) { maybeCrime(6, .12); return modo(c, r < TEMPLE[g] * 1.4 ? 'furia' : 'huye', rand(12, 18)); }      // una y otra vez: pánico
  if (a.modo === 'huye') return;
  if (cierre > 15) return modo(c, r < TEMPLE[g] ? 'furia' : g === 'miedoso' || r > .6 ? 'huye' : 'grita', rand(8, 13));
  modo(c, r < TEMPLE[g] ? 'furia' : 'grita', r < TEMPLE[g] ? rand(16, 24) : rand(2.8, 4.6));
}
const asusta = c => { if (c.ai) modo(c, 'huye', rand(10, 16)); };
// vuelve a su carril por la calle que tenga más cerca
function recoloca(c) { const a = c.ai, n = nearestEdge(c.x, c.z); if (n.e.ped) return; a.e = n.e; a.dir = n.e.uni || Math.sin(c.a) * n.e.dx + Math.cos(c.a) * n.e.dz > 0 ? 1 : -1; a.k = 0; a.q = []; }
// se baja del coche con la puerta abierta y va a por ti
function saleAPor(c) {
  c.v = 0; c.ai = null; c.driver = null; abre(c, 1); const s = Math.cos(c.a), q = -Math.sin(c.a), k = makeNPC(c.x + s * 1.9, c.z + q * 1.9, pick(PED_COLORS), '#333'); collide(k, .5, 0); k.a = Math.atan2(P.x - k.x, P.z - k.z); peds.push(k); genio(k); k.gen = 'chulo'; pelear(k); k.riña = 26; k.miCoche = c; return k;
}
/* embiste al coche del jugador hasta pararlo; true mientras lleve él el volante */
function furia(c, dt) {
  const a = c.ai, o = P.car, d = dist(c, P), v = o ? Math.abs(o.v) : 0; if (P.inside || P.dead || d > 95 || (a.mt -= dt) <= 0 || o && (o.t.air || o.t.big)) { a.modo = null; recoloca(c); return false; }
  const para = !o || v < 3.5; a.quieto = para && d < 8 ? a.quieto + dt : 0; if (a.quieto > .7 && Math.abs(c.v) < 4) { saleAPor(c); return true; }
  const lead = clamp(d * .04, 0, 1), t = { x: P.x + (o ? Math.sin(o.a) * o.v * lead : 0), z: P.z + (o ? Math.cos(o.a) * o.v * lead : 0) }, f = angDiff(Math.atan2(t.x - c.x, t.z - c.z), c.a);
  if ((a.atras = (a.atras || 0) - dt) > 0) { c.v += clamp(-6 - c.v, -20 * dt, 20 * dt); c.a -= Math.sign(f) * 1.1 * dt; return true; }
  a.trabado = Math.abs(c.v) < 1.5 && !para ? (a.trabado || 0) + dt : 0; if (a.trabado > .9) { a.atras = .9; a.trabado = 0; }
  vira(c, f, 2.6, dt); const goal = para ? Math.min(12, Math.max(0, d - 5) * 2.2) : Math.abs(f) > .9 ? 9 : Math.min(c.t.max * .95, v + 7); c.v += clamp(goal - c.v, -26 * dt, 11 * dt); return true;
}
// a pie de coche: si estás dentro y parado, tira de ti
function tiraDe(p, dt) { const c = P.car; if (!c || c.y > 1 || c.t.big || c.t.air || Math.abs(c.v) > 4) { p.tira = 0; return false; } p.tira = (p.tira || 0) + dt; if (p.tira > .25) abre(c, (p.x - c.x) * Math.cos(c.a) - (p.z - c.z) * Math.sin(c.a) > 0 ? 1 : -1); if (p.tira > 1.3) { p.tira = 0; avisa('te sacan', p); } return true; }

export { asusta, furia, golpeado, recoloca, tiraDe };
