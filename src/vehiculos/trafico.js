/* Tráfico: aparición y conducción automática por las calles. */
import { angDiff, clamp, dist, pick, rand } from '../nucleo/utiles.js';
import { cocheDeCalle } from '../contenido/coches.js';
import { P, T, cars, peds } from '../nucleo/estado.js';
import { EDGES, carriles, edgePt, ejeCarril } from '../mundo/madrid.js';
import { Snd } from '../motor/audio.js';
import { vira } from './dinamica.js';
import { addRider, spawnCar } from './vehiculos.js';
// tráfico: recorre las calles por su carril derecho y rodea las glorietas
const drivable = n => n.adj.filter(e => !e.ped && !e.quiet), ROADS = EDGES.filter(e => !e.ped && !e.quiet);
const endGap = n => n.cl + (n.rb ? 3 : 1);
const laneAt = (e, dir, t, k) => edgePt(e, dir > 0 ? t : e.len - t, ejeCarril(e, dir, Math.min(k || 0, Math.max(0, carriles(e, dir) - 1))));
const azarCarril = (e, dir) => Math.random() * carriles(e, dir) | 0, sentido = e => e.uni || Math.random() < .5 ? 1 : -1;
function spawnTraffic(far) {
  for (let tries = 0; tries < 60; tries++) {
    const e = pick(ROADS), dir = sentido(e), k = azarCarril(e, dir); if (e.len < 30) continue;
    const p = laneAt(e, dir, rand(e.a.cl + 2, e.len - e.b.cl - 2), k), d = dist(p, P);
    if ((far && d < 70) || d > 210 || cars.some(c => dist(c, p) < 10)) continue;
    const c = spawnCar(Math.random() < .035 ? 'blindado' : cocheDeCalle(), p.x, p.z, Math.atan2(e.dx * dir, e.dz * dir));
    c.driver = 'npc'; c.traffic = true; if (c.type === 'moto') addRider(c); c.ai = { e, dir, k, q: [], stuck: 0 };
    return;
  }
}
function nextStreet(ai) {
  const n = ai.dir > 0 ? ai.e.b : ai.e.a, sale = drivable(n).filter(e => carriles(e, e.a === n ? 1 : -1)), out = sale.filter(e => e !== ai.e), e = pick(out.length ? out : sale), dir = e.a === n ? 1 : -1, k = azarCarril(e, dir), exit = laneAt(e, dir, endGap(n) + 1, k);
  ai.q = [];
  if (n.rb) {      // en la glorieta se gira dejando la fuente a la izquierda
    const p = laneAt(ai.e, ai.dir, ai.e.len - n.rb, ai.k), R = n.rb * (.58 + .11 * Math.min(ai.k || 0, 2)), a0 = Math.atan2(p.z - n.z, p.x - n.x); let d = a0 - Math.atan2(exit.z - n.z, exit.x - n.x); while (d < .25) d += 6.2832;
    for (let k = .35; k < d - .3; k += .45) ai.q.push({ x: n.x + Math.cos(a0 - k) * R, z: n.z + Math.sin(a0 - k) * R });
  }
  ai.q.push(exit); ai.e = e; ai.dir = dir; ai.k = k;
}
function trafficAI(c, dt) {
  const ai = c.ai; let target;
  if (!ai.q.length) { const f = (c.x - ai.e.a.x) * ai.e.dx + (c.z - ai.e.a.z) * ai.e.dz, t = ai.dir > 0 ? f : ai.e.len - f, n = ai.dir > 0 ? ai.e.b : ai.e.a; if (t > ai.e.len - endGap(n)) nextStreet(ai); else target = laneAt(ai.e, ai.dir, Math.min(ai.e.len, Math.max(0, t) + 8), ai.k); }
  if (ai.q.length) { target = ai.q[0]; if (dist(c, target) < 3.4) ai.q.shift(); }
  const fx_ = Math.sin(c.a), fz = Math.cos(c.a);
  const ahead = o => { const dx = o.x - c.x, dz = o.z - c.z, f = dx * fx_ + dz * fz; return f > 0 && f < 8 && Math.abs(dx * fz - dz * fx_) < 2; };
  let stop = cars.some(o => o !== c && o.y < 2 && ahead(o)) || (!P.car && !P.inside && ahead(P)) || peds.some(p => !p.down && ahead(p));
  ai.stuck = stop ? ai.stuck + dt : Math.max(0, ai.stuck - dt * 2);
  // con más de un carril, quien se encuentra un atasco lo rodea
  if (ai.stuck > 2 && !ai.q.length && carriles(ai.e, ai.dir) > 1 && T > (ai.muda || 0)) { ai.muda = T + 5; ai.k = (ai.k + 1) % carriles(ai.e, ai.dir); stop = false; }
  if (ai.stuck > 6) { stop = false; if (ai.stuck > 8) ai.stuck = 0; }
  const want = Math.atan2(target.x - c.x, target.z - c.z), diff = angDiff(want, c.a);
  if (c.caja) return; vira(c, diff, 3.2, dt);
  const goal = stop ? 0 : Math.abs(diff) > .4 ? 5 : 10;
  c.v += clamp(goal - c.v, -30 * dt, 8 * dt);
  if (stop && P.car && ai.stuck > 2 && ai.stuck < 2.05) Snd.horn();
}

export { ROADS, laneAt, spawnTraffic, trafficAI };
