/* Tráfico: aparición y conducción automática por las calles. Cada conductor guarda distancia, frena con tiempo, cede en los cruces y tiene su prisa. */
import { angDiff, clamp, dist, pick, rand } from '../nucleo/utiles.js';
import { cocheDeCalle } from '../contenido/coches.js';
import { P, T, camYaw, cars, peds } from '../nucleo/estado.js';
import { Q } from '../motor/gfx.js';
import { EDGES, carriles, edgePt, ejeCarril } from '../mundo/madrid.js';
import { Snd } from '../motor/audio.js';
import { estorbo, medidas, solape } from './cajas.js';
import { furia, recoloca } from './conductores.js';
import { vira } from './dinamica.js';
import { blockedLine } from '../motor/colisiones.js';
import { addRider, removeCar, spawnCar } from './vehiculos.js';
// recorre las calles por su carril derecho y rodea las glorietas
const drivable = n => n.adj.filter(e => !e.ped && !e.quiet), ROADS = EDGES.filter(e => !e.ped && !e.quiet);
const RITMO = { paseo: 13, castellana: 16, granvia: 11.5, alcala: 12, avenida: 13, bateria: 11.5, calle: 9.8, unica: 8.6, unica2: 10 };
const endGap = n => n.cl + (n.rb ? 3 : 1);
const laneAt = (e, dir, t, k) => edgePt(e, dir > 0 ? t : e.len - t, ejeCarril(e, dir, Math.min(k || 0, Math.max(0, carriles(e, dir) - 1))));
const azarCarril = (e, dir) => Math.random() * carriles(e, dir) | 0, sentido = e => e.uni || Math.random() < .5 ? 1 : -1;
/* ---------- aparecer y desaparecer ---------- */
const alcance = () => clamp(Q().far * .92, 172, 270);      // hasta dónde hay tráfico: lo que alcanza la vista
const enVista = (p, d) => Math.abs(angDiff(Math.atan2(p.x - P.x, p.z - P.z), camYaw)) < 1 && !blockedLine(p, P) && d < alcance();
const ENTORNO = { x: 1e9, z: 0, l: [] };
function callesCerca() {
  if (Math.hypot(ENTORNO.x - P.x, ENTORNO.z - P.z) < 25) return ENTORNO.l; ENTORNO.x = P.x; ENTORNO.z = P.z; const R = alcance();
  // las calles anchas y las que se ven desde aquí salen más veces en el sorteo
  const l = ROADS.filter(e => { const t = clamp((P.x - e.a.x) * e.dx + (P.z - e.a.z) * e.dz, 0, e.len); return e.len > 30 && Math.hypot(e.a.x + e.dx * t - P.x, e.a.z + e.dz * t - P.z) < R; });
  ENTORNO.v = new Set(l.filter(e => [.1, .3, .5, .7, .9].some(f => !blockedLine(edgePt(e, e.len * f, 0), P)))); return ENTORNO.l = l.flatMap(e => Array(Math.max(1, e.car | 0) * (ENTORNO.v.has(e) ? 9 : 1)).fill(e));
}
function spawnTraffic(far) {
  const R = alcance(), L = callesCerca(), v = P.car ? P.car.v : 0; if (!L.length) return;
  for (let tries = 0; tries < 70; tries++) {
    const e = pick(L), dir = sentido(e), k = azarCarril(e, dir), p = laneAt(e, dir, rand(e.a.cl + 2, e.len - e.b.cl - 2), k), d = dist(p, P); if (d > (ENTORNO.v.has(e) ? R : 115) || cars.some(c => dist(c, p) < 11)) continue;
    // a la vista solo aparecen en el fondo; conduciendo, casi todos por delante
    if (far && (d < 45 || d < R * .72 && enVista(p, d))) continue; if (far && v > 8 && tries < 45 && (p.x - P.x) * Math.sin(P.a) + (p.z - P.z) * Math.cos(P.a) < d * .2) continue;
    const c = spawnCar(Math.random() < .035 ? 'blindado' : cocheDeCalle(), p.x, p.z, Math.atan2(e.dx * dir, e.dz * dir));
    c.driver = 'npc'; c.traffic = true; if (c.type === 'moto') addRider(c); c.ai = { e, dir, k, q: [], stuck: 0, brio: rand(.84, 1.2) }; c.v = far ? 8 : rand(0, 8); return c;
  }
}
// una vez por fotograma: se retiran los que ya no pintan nada y entran los que faltan
function renuevaTrafico(dt) {
  const R = alcance(), v = P.car ? Math.abs(P.car.v) : 0; let n = 0;
  for (const c of [...cars]) { const d = dist(c, P), atras = v > 10 && (c.x - P.x) * Math.sin(P.a) + (c.z - P.z) * Math.cos(P.a) < -d * .4;
    if (c.driver === 'npc' && !c.keep && (d > R + 40 || atras && d > 120 || d > 140 && Math.random() < dt * 2 && !(ENTORNO.v && ENTORNO.v.has(c.ai && c.ai.e)) && blockedLine(c, P)) || c.traffic && !c.driver && !c.used && !P.inside && d > 130) removeCar(c); else if (c.ai) n++; }
  if (n < Q().cars && Math.random() < dt * (v > 10 ? 26 : 12)) spawnTraffic(true);
}
/* ---------- conducir ---------- */
function nextStreet(ai) {
  const n = ai.dir > 0 ? ai.e.b : ai.e.a, sale = drivable(n).filter(e => carriles(e, e.a === n ? 1 : -1)), out = sale.filter(e => e !== ai.e), e = pick(out.length ? out : sale), dir = e.a === n ? 1 : -1, k = azarCarril(e, dir), exit = laneAt(e, dir, endGap(n) + 1, k);
  ai.q = [];
  if (n.rb) {      // en la glorieta se gira dejando la fuente a la izquierda
    const p = laneAt(ai.e, ai.dir, ai.e.len - n.rb, ai.k), R = n.rb * (.58 + .11 * Math.min(ai.k || 0, 2)), a0 = Math.atan2(p.z - n.z, p.x - n.x); let d = a0 - Math.atan2(exit.z - n.z, exit.x - n.x); while (d < .25) d += 6.2832;
    for (let k = .35; k < d - .3; k += .45) ai.q.push({ x: n.x + Math.cos(a0 - k) * R, z: n.z + Math.sin(a0 - k) * R });
  }
  ai.q.push(exit); ai.e = e; ai.dir = dir; ai.k = k;
}
// en un cruce sin glorieta solo pasan a la vez los que van en la misma línea
function cede(c, n, falta) {
  // en la glorieta manda quien ya está dentro
  if (n.rb && falta < 7 && falta > 0) { const s = Math.sin(c.a), q = Math.cos(c.a), X = c.x + s * (falta + 5), Z = c.z + q * (falta + 5); if ((c.ai.espera = cars.some(o => o !== c && o.ai && o.ai.q.length && Math.hypot(o.x - X, o.z - Z) < 11 && (X - o.x) * Math.sin(o.a) + (Z - o.z) * Math.cos(o.a) > -2 && Math.abs(Math.sin(o.a - c.a)) > .3) ? (c.ai.espera || 0) + 1 / 30 : 0) > 0 && c.ai.espera < 6) return true; }
  const ai = c.ai, l = n.cruza = (n.cruza || []).filter(q => cars.includes(q.c) && q.c.ai && T < q.t && (q.c.ai.q.length || dist(q.c, n) < n.cl + 4)); if (n.rb || n.adj.length < 3 || falta > 12 || l.some(q => q.c === c)) return false;
  if (l.some(q => Math.abs(Math.sin(angDiff(q.a, c.a))) > .5)) return true; if (falta < 7) l.push({ c, a: c.a, t: T + 6 }); return false;
}
/* lo que hay delante, a qué distancia y a qué velocidad se va */
function delante(c, ai) {
  const s = Math.sin(c.a), q = Math.cos(c.a), [w, l] = medidas(c), ve = 9 + Math.max(0, c.v) * 1.5; let gap = 99, vl = 0, por = null;
  for (const o of cars) { if (o === c || o.y > 2) continue; const dx = o.x - c.x, dz = o.z - c.z; if (Math.abs(dx) > ve + 5 || Math.abs(dz) > ve + 5) continue; const f = dx * s + dz * q; if (f <= 0) continue; const [ow, ol] = estorbo(c, o), g = f - l - ol; if (g > ve || Math.abs(dx * q - dz * s) > w + ow + (o.aparcado ? .05 : .3)) continue; if (g < gap) { gap = g; vl = o.v * Math.cos(o.a - c.a); por = o; } }
  const persona = o => { const dx = o.x - c.x, dz = o.z - c.z, f = dx * s + dz * q; if (f > 0 && f - l < Math.min(ve, 14) && Math.abs(dx * q - dz * s) < w + .55 && f - l - .4 < gap) { gap = f - l - .4; vl = 0; por = o; } };
  if (!P.car && !P.inside && P.y < 2) persona(P); if (dist(c, P) < 110) for (const p of peds) if (!p.down && Math.abs(p.x - c.x) < 18 && Math.abs(p.z - c.z) < 18) persona(p); return [gap, vl, por];
}
/* al girar en un cruce se mira un segundo por delante: si dos se van a tocar, espera el que tiene al otro más de frente */
const futuro = (c, t) => { const v = Math.max(c.v, 2.5), w = clamp(c.wr || 0, -1.5, 1.5), a = c.a + w * t / 2; return { ...c, x: c.x + Math.sin(a) * v * t, z: c.z + Math.cos(a) * v * t, a: c.a + w * t }; };
const deFrente = (c, o) => ((o.x - c.x) * Math.sin(c.a) + (o.z - c.z) * Math.cos(c.a)) / (dist(c, o) || 1);
function seCruzan(c) { let f = null; for (const o of cars) { if (o === c || !o.ai || o.aparcado || dist(o, c) > 12 || deFrente(c, o) < Math.max(.1, deFrente(o, c))) continue; f = f || [.45, .9].map(t => futuro(c, t)); if ([.45, .9].some((t, i) => solape(f[i], futuro(o, t)))) return true; } return false; }
const tapaAtras = c => { const q = { ...c, x: c.x - Math.sin(c.a) * 1.8, z: c.z - Math.cos(c.a) * 1.8 }; return cars.some(o => o !== c && dist(o, c) < 10 && deFrente(c, o) < .2 && solape(q, o)); };
const carrilLibre = (c, e, dir, k) => { const f = (c.x - e.a.x) * e.dx + (c.z - e.a.z) * e.dz, p = laneAt(e, dir, dir > 0 ? f : e.len - f, k); return !cars.some(o => o !== c && !o.aparcado && Math.hypot(o.x - p.x, o.z - p.z) < 9 && Math.abs((o.x - p.x) * e.dz - (o.z - p.z) * e.dx) < 1.6); };
function trafficAI(c, dt) {
  const ai = c.ai; if (c.caja) return; if (c.atraco) { c.v -= clamp(c.v, -22 * dt, 22 * dt); return; }
  if (ai.modo === 'furia' && furia(c, dt)) return; if (!c.ai) return; if (ai.modo && (ai.mt -= dt) <= 0) { ai.modo = null; recoloca(c); }
  const huye = ai.modo === 'huye'; let target, falta = 99, ir = (RITMO[ai.e.tipo] || 10) * (ai.brio || 1); if (huye) ir = Math.min(c.t.max * .85, 23);
  if (!ai.q.length) {
    const f = (c.x - ai.e.a.x) * ai.e.dx + (c.z - ai.e.a.z) * ai.e.dz, t = ai.dir > 0 ? f : ai.e.len - f, n = ai.dir > 0 ? ai.e.b : ai.e.a; falta = ai.e.len - endGap(n) - t; const lat = (c.x - ai.e.a.x) * -ai.e.dz + (c.z - ai.e.a.z) * ai.e.dx; if (Math.abs(lat) > ai.e.hw + 6 && falta > 0 && T > (ai.recT || 0)) { ai.recT = T + 3; recoloca(c); }
    if (falta < 0) nextStreet(ai); else { target = laneAt(ai.e, ai.dir, Math.min(ai.e.len, Math.max(0, t) + 6 + Math.max(0, c.v) * .45), ai.k); if (ai.lado && T < ai.ladoT) { target.x += Math.cos(c.a) * ai.lado; target.z -= Math.sin(c.a) * ai.lado; } if (falta < 22) ir = Math.min(ir, huye ? 13 : 7 + falta * .3); if (!huye && cede(c, n, falta)) ir = Math.min(ir, Math.sqrt(2 * 5 * Math.max(0, falta - 1))); }
  }
  if (ai.q.length) { target = ai.q[0]; if (dist(c, target) < 3.4) ai.q.shift(); ir = Math.min(ir, huye ? 12 : 7.5); }
  const [gap, vl, por] = delante(c, ai), parado = ai.modo === 'grita', want = Math.atan2(target.x - c.x, target.z - c.z), diff = angDiff(want, c.a);
  if (Math.abs(diff) > .4) ir = Math.min(ir, huye ? 9 : 5.5); ir = parado ? 0 : Math.min(ir, gap < 1.6 ? 0 : Math.sqrt(2 * 6 * (gap - 1.6)) + Math.max(0, vl) * .92);
  if (!huye && (ai.q.length || falta < 4) && seCruzan(c)) ir = 0; const stop = !parado && ir < .4; ai.stuck = stop ? ai.stuck + dt : Math.max(0, ai.stuck - dt * 2);
  // con más de un carril, adelanta a quien va lento o está parado
  if (!ai.q.length && falta > 25 && gap < 14 && vl < ir + 2 && carriles(ai.e, ai.dir) > 1 && T > (ai.muda || 0)) { const k = (ai.k + 1) % carriles(ai.e, ai.dir), k2 = ai.k > 0 ? ai.k - 1 : k; for (const j of [k2, k]) if (carrilLibre(c, ai.e, ai.dir, j)) { ai.k = j; ai.muda = T + (huye ? 1.2 : 4); break; } }
  // atascado: recula un poco y prueba por un lado
  if ((ai.atras = (ai.atras || 0) - dt) > 0) { c.v += clamp((tapaAtras(c) ? 0 : -3) - c.v, -9 * dt, 9 * dt); return; }
  if (ai.stuck > (huye ? 1 : 6)) { ai.stuck = 0; if (por !== P) { ai.atras = 1; ai.lado = Math.random() < .5 ? 1.3 : -1.3; ai.ladoT = T + 4; } }
  vira(c, diff, 3.2, dt); c.v += clamp(ir - c.v, -(gap < 5 ? 30 : 15) * dt, (huye ? 11 : 5.5) * dt); if (stop && por && (por === P.car || por === P) && ai.stuck > 2 && ai.stuck < 2 + dt * 1.5) Snd.horn();
}

export { ROADS, laneAt, renuevaTrafico, spawnTraffic, trafficAI };
