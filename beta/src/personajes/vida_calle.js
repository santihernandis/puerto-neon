/* Vida en la calle: cada peatón tiene un motivo, un camino por la acera y paradas con sentido. También cómo esquiva y cómo se aparta. */
import { angDiff, clamp, dist, pick, rand } from '../nucleo/utiles.js';
import { escucha } from '../nucleo/eventos.js';
import { BAJOS, DICHOS, HABITANTES, MOTIVOS, TELAS } from '../contenido/habitantes.js';
import { P, S, T, cars, peds, wanted } from '../nucleo/estado.js';
import { bx } from '../motor/gfx.js';
import { PLAZAS } from '../mundo/alumbrado.js';
import { pasoAbierto, pidePaso } from '../mundo/semaforos.js';
import { places } from '../mundo/world.js';
import { EDGES, METRO, andaPor, edgePt, isWater } from '../mundo/madrid.js';
import { inSolid, near } from '../motor/colisiones.js';
import { POSES, bubble } from './gestos.js';

/* ---------- por dónde se puede andar ---------- */
const tapado = (x, z, m) => isWater(x, z) || near(x, z).some(s => inSolid(s, x, z, m));
const enCalzada = (x, z) => EDGES.some(e => { if (e.ped) return false; const X = x - e.a.x, Z = z - e.a.z, f = X * e.dx + Z * e.dz; return f > 0 && f < e.len && Math.abs(Z * e.dx - X * e.dz) < e.hw - .2; });
function viaLibre(a, b, calzada) { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(d / 1.2)); for (let i = 0; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; if (tapado(x, z, .5) || (!calzada && enCalzada(x, z))) return false; } return true; }
const acera = (e, s, t, l) => edgePt(e, t, e.ped ? andaPor(e, l) : s * andaPor(e, l));
const ini = (n, e) => Math.min(n.cl + 1, e.len * .4);

/* ---------- puertas con destino, por calle y lado ---------- */
const COMIDA = ['burger', 'taberna', 'churros', 'mercado'], TRABAJO = ['banco', 'hospital', 'coches', 'ropa', 'casa', 'casino', 'atocha', 'prado'];
let PORTALES = null;
function montaPuertas() {
  PORTALES = new Map(); const pon = (x, z, tipo, id) => { for (const e of EDGES) { const X = x - e.a.x, Z = z - e.a.z, t = X * e.dx + Z * e.dz, l = Z * e.dx - X * e.dz; if (t < 0 || t > e.len || Math.abs(l) > e.hw + e.ac + 6) continue; const s = l < 0 ? -1 : 1, L = PORTALES.get(e) || []; L.push({ x, z, t, s, tipo, id }); PORTALES.set(e, L); return; } };
  for (const p of places) if (p.nx !== undefined) { if (COMIDA.includes(p.id)) pon(p.x + p.nx * .6, p.z + p.nz * .6, 'comida', p.id); else if (TRABAJO.includes(p.id)) pon(p.x + p.nx * .6, p.z + p.nz * .6, 'trabajo', p.id); } for (const m of METRO) pon(m.x, m.z, 'metro', m.name);
}

/* ---------- quién es cada cual ---------- */
const sale = o => { if (!o.horas) return true; const h = S.time < 6 && o.horas[1] > 24 ? S.time + 24 : S.time; return h >= o.horas[0] && h < o.horas[1]; };
const pesa = L => { let t = 0; for (const q of L) t += q[1]; t *= Math.random(); for (const q of L) if ((t -= q[1]) <= 0) return q[0]; return L[0][0]; };
function eligeOficio() { return pesa(Object.keys(HABITANTES).filter(k => sale(HABITANTES[k]) && !(HABITANTES[k].uno && peds.some(p => p.oficio === k))).map(k => [k, HABITANTES[k].veces])); }
const vestir = k => [pick(HABITANTES[k].camisas || TELAS), pick(HABITANTES[k].bajos || BAJOS)];
// rasgos propios, de 0 a 1: la media del oficio más lo que cada persona tiene de suyo
function rasgos(p) { if (p.rasgos) return p.rasgos; const o = HABITANTES[p.oficio] || {}, r = o.rasgos || {}, u = k => clamp(.5 + (r[k] || 0) + rand(-.35, .35), 0, 1); return p.rasgos = { valor: u('valor'), curioso: u('curioso'), civico: u('civico'), prisa: u('prisa'), reflejos: rand(.2, 1) }; }
function nace(p, oficio, sitio) { p.oficio = oficio; const o = HABITANTES[oficio]; p.agente = !!o.agente; rasgos(p); p.vida = { m: pesa(Object.entries(o.motivos)), ruta: [], i: 0, sitio, para: null, voz: T + rand(4, 30), lleva: null }; if (o.lleva) coge(p, o.lleva); return p; }

/* ---------- cosas en la mano ---------- */
const COSAS = { caja: h => bx(h, 0, -.02, .17, .34, .26, .3, '#b98a52'), bocadillo: h => bx(h, 0, -.01, .08, .07, .06, .2, '#c99a4b'), mapa: h => bx(h, -.08, .02, .1, .34, .24, .012, '#efe7cf') };
function coge(p, k) { suelta(p); const h = p.mesh.userData.hand; if (h && COSAS[k]) p.vida.lleva = { k, m: COSAS[k](h) }; }
function suelta(p) { const v = p.vida; if (v && v.lleva) { if (v.lleva.m.parent) v.lleva.m.parent.remove(v.lleva.m); v.lleva = null; } }

/* ---------- camino ---------- */
// al llegar a un cruce se dobla la esquina por la misma acera; cruzar la calle es la excepción y se mira antes
// extremos del paso de cebra de la calle g junto al cruce n, saliendo del lado s; cada uno por su sitio (l)
const cebra = (g, n, s, l) => [s, -s].map(k => { const t = n.cl + 1.1 + clamp(l, -1, 1) * .9; return edgePt(g, g.b === n ? g.len - t : t, k * (g.hw + 1.5)); });
const pisable = q => !enCalzada(q.x, q.z) && !tapado(q.x, q.z, .4);
function doblar(v) {
  const { e, s, dir, l } = v.sitio, n = dir > 0 ? e.b : e.a, de = acera(e, s, dir > 0 ? e.len - ini(n, e) : ini(n, e), l), op = [];
  for (const f of n.adj) for (const s2 of f.ped ? [1] : [1, -1]) { if (f === e) continue; const d2 = f.a === n ? 1 : -1, a = acera(f, s2, d2 > 0 ? ini(n, f) : f.len - ini(n, f), l); op.push({ f, s2, d2, a, d: Math.hypot(a.x - de.x, a.z - de.z) }); }
  op.sort((a, b) => a.d - b.d); const cruzaria = op.length > 1 && Math.random() < .3; let o = op[cruzaria ? 1 : 0];
  if (!o) { v.sitio = { e, s, dir: -dir, l }; return; }
  if (n.rb) {
    const cruza = !viaLibre(de, o.a, false), R = Math.max(n.rb + 1.5, Math.hypot(de.x - n.x, de.z - n.z)), a0 = Math.atan2(de.z - n.z, de.x - n.x), da = angDiff(Math.atan2(o.a.z - n.z, o.a.x - n.x), a0), k = Math.ceil(Math.abs(da) / .5); if (Math.abs(da) > 2.2) { v.sitio = { e, s, dir: -dir, l }; return; }
    for (let i = 1; i < k; i++) v.ruta.push({ x: n.x + Math.cos(a0 + da * i / k) * R, z: n.z + Math.sin(a0 + da * i / k) * R, cruce: cruza }); v.ruta.push({ x: o.a.x, z: o.a.z, cruce: cruza });
  } else {      // primera salida a la que se llega por la acera, o cruzando por el paso de la calle en que se está o por el de la calle a la que se va; si no hay, media vuelta
    let par = null; o = op.slice(cruzaria ? 1 : 0).find(c => viaLibre(de, c.a, false) || (par = [!e.ped && cebra(e, n, s, l), !c.f.ped && cebra(c.f, n, -c.s2, l)].find(q => q && pisable(q[0]) && pisable(q[1]) && viaLibre(de, q[0], false) && viaLibre(q[1], c.a, false)))); if (!o) { v.sitio = { e, s, dir: -dir, l }; return; }
    if (par) v.ruta.push({ ...par[0], borde: true }, { ...par[1], cruce: true, sem: n.sem || null }); v.ruta.push(o.a);
  }
  v.sitio = { e: o.f, s: o.f.ped ? 1 : o.s2, dir: o.d2, l };
}
function traza(p) {      // próximo tramo: unas calles y, al final, una parada con motivo
  const v = p.vida, M = MOTIVOS[v.m]; v.ruta = []; v.i = 0; v.para = null; if (!PORTALES) montaPuertas();
  if (v.sitio.plz) { const z = v.sitio.plz; let a = p, ok = 0; for (let k = 0; k < 14 && ok < 2; k++) { const b = { x: z[0] + rand(-z[2], z[2]), z: z[1] + rand(-z[3], z[3]) }; if (Math.hypot(b.x - a.x, b.z - a.z) > 5 && viaLibre(a, b, false)) { v.ruta.push(b); a = b; ok++; } } if (ok) v.para = { k: pick(M.para.filter(k => k !== 'escaparate' && k !== 'entrega').concat(v.m === 'visita' ? [] : ['movil'])) }; else v.para = { k: 'movil' }; return; }
  const cuantos = Math.round(rand(...M.tramos));
  for (let k = 0; k < cuantos; k++) {
    const q = v.sitio, { e, s, dir, l } = q, fin = k === cuantos - 1, n0 = dir > 0 ? ini(e.a, e) : e.len - ini(e.b, e), t0 = k ? n0 : clamp((p.x - e.a.x) * e.dx + (p.z - e.a.z) * e.dz, 0, e.len);
    const pu = (PORTALES.get(e) || []).find(d => M.destino && M.destino.includes(d.tipo) && (e.ped || d.s === s) && (d.t - t0) * dir > 3);
    if (pu) { v.ruta.push(acera(e, s, pu.t, l), { x: pu.x, z: pu.z, puerta: true }); v.para = { k: 'entra', id: pu.id }; return; }
    if (fin) { const lim = dir > 0 ? e.len - ini(e.b, e) : ini(e.a, e), t = t0 + (lim - t0) * rand(.35, .9), k2 = pick(M.para), pared = /escaparate|apoyado|entrega|come|movil/.test(k2) && !e.ped, a = acera(e, s, t, l), b = pared ? edgePt(e, t, s * (e.hw + e.ac - .55)) : a; v.ruta.push(a); if (pared && !tapado(b.x, b.z, .45)) v.ruta.push(b); v.para = { k: k2, s, e, dentro: pared }; return; }
    v.ruta.push(acera(e, s, dir > 0 ? e.len - ini(e.b, e) : ini(e.a, e), l)); doblar(v);
  }
}
// cerca de aquí, en qué calle o plaza está: para retomar la vida tras un susto
function sitioDe(p) {
  for (const z of PLAZAS) if (Math.abs(p.x - z[0]) < z[2] + 2 && Math.abs(p.z - z[1]) < z[3] + 2) return { plz: z };
  let b = null, d = 1e9, s = 1; for (const e of EDGES) { const X = p.x - e.a.x, Z = p.z - e.a.z, t = clamp(X * e.dx + Z * e.dz, 0, e.len), l = Z * e.dx - X * e.dz, k = Math.hypot(e.a.x + e.dx * t - p.x, e.a.z + e.dz * t - p.z); if (k < d) { d = k; b = e; s = l < 0 ? -1 : 1; } }
  return { e: b, s: b.ped ? 1 : s, dir: Math.random() < .5 ? 1 : -1, l: rand(-1, 1) };
}

/* ---------- andar: girar con el cuerpo, rodear y no quedarse contra una pared ---------- */
const PRUEBA = [0, .55, -.55, 1.05, -1.05, 1.6, -1.6, 2.3, -2.3];
function guia(p, tx, tz, sp, dt) {
  const d = Math.hypot(tx - p.x, tz - p.z); if (d < .02) { p.speed = 0; return d; } const quiere = Math.atan2(tx - p.x, tz - p.z), cerca = Math.hypot(p.x - P.x, p.z - P.z) < 70;
  if (cerca && (p.sonda = (p.sonda || 0) - dt) <= 0) {      // cuatro veces por segundo basta
    p.sonda = .22 + Math.random() * .08; const L = Math.min(d, .9 + sp * .3); let el = 0;
    for (const o of PRUEBA) { const q = p.lado < 0 ? -o : o, x = p.x + Math.sin(quiere + q) * L, z = p.z + Math.cos(quiere + q) * L; if (!tapado(x, z, .42)) { el = q; break; } } p.desvio = el; if (el) p.lado = Math.sign(el);
    if (!el) for (const o of peds) if (o !== p && Math.abs(o.x - p.x) < 1.8 && Math.abs(o.z - p.z) < 1.8) { const e = dist(o, p); if (e < 1.7 && e > .01 && Math.abs(angDiff(Math.atan2(o.x - p.x, o.z - p.z), quiere)) < .9) { p.desvio = -.5; break; } }      // al cruzarse, cada cual por su derecha
  }
  const h = quiere + (cerca ? p.desvio || 0 : 0), g = angDiff(h, p.a); p.a += clamp(g, -7.5 * dt, 7.5 * dt); const v = sp * clamp(Math.cos(g) + .15, .12, 1); p.speed = Math.max(v, .35); p.x += Math.sin(h) * v * dt; p.z += Math.cos(h) * v * dt;
  // si en un segundo no ha avanzado, no insiste
  if ((p.marca = (p.marca || 0) + dt) > 1) { p.marca = 0; const m = Math.hypot(p.x - (p.mx === undefined ? 1e6 : p.mx), p.z - p.mz); p.mx = p.x; p.mz = p.z; if (m < sp * .3) { p.atasco = (p.atasco || 0) + 1; p.lado = -(p.lado || 1); } else p.atasco = 0; }
  return d;
}
function separa(p, dt) {      // nadie ocupa el sitio de otro
  if (Math.hypot(p.x - P.x, p.z - P.z) > 60) return; for (const o of peds) { if (o === p || o.room !== p.room) continue; const dx = p.x - o.x, dz = p.z - o.z; if (Math.abs(dx) > .75 || Math.abs(dz) > .75) continue; const d = Math.hypot(dx, dz); if (d > .75) continue; const k = (.75 - d) * Math.min(1, dt * 7), a = d > .01 ? Math.atan2(dx, dz) : p.phase; p.x += Math.sin(a) * k; p.z += Math.cos(a) * k; }
}

/* ---------- apartarse: del coche que viene, siempre que dé tiempo; de quien corre, con un paso al lado ---------- */
function esquiva(p, dt) {
  if (p.salto > 0) { p.salto -= dt; p.x += p.sx * dt; p.z += p.sz * dt; p.speed = Math.max(p.speed || 0, 4); p.pose = p.saltoF ? 'aparta' : null; return true; }
  if (p.keep && !P.car || p.room || (p.ojo = (p.ojo || 0) - dt) > 0) return false; p.ojo = .12; const r = rasgos(p);
  if (Math.hypot(p.x - P.x, p.z - P.z) > 45) return false;
  for (const c of cars) {
    const v = Math.abs(c.v); if (v < 6 || c.y > 1.5) continue; const dx = p.x - c.x, dz = p.z - c.z; if (Math.abs(dx) > 26 || Math.abs(dz) > 26) continue;
    const s = Math.sign(c.v), fx = Math.sin(c.a) * s, fz = Math.cos(c.a) * s, f = dx * fx + dz * fz, l = dx * fz - dz * fx; if (f < 0 || f > v * (.45 + r.reflejos * .55) || Math.abs(l) > (c.t.big ? 3 : 2.1)) continue;
    let k = l < 0 ? -1 : 1; if (tapado(p.x + fz * k * 2, p.z - fx * k * 2, .4)) k = -k; const q = 6.2; p.sx = fz * k * q; p.sz = -fx * k * q; p.salto = .42; p.saltoF = true; p.a = Math.atan2(-dx, -dz); if (c === P.car && Math.random() < .35) bubble(p, pick(DICHOS[v > 14 ? 'coche' : 'aparta']), 'ira'); p.casi = c === P.car ? T : 0; return true;
  }
  if (!P.car && !P.inside && P.speed > 5) {
    const dx = p.x - P.x, dz = p.z - P.z, fx = Math.sin(P.a), fz = Math.cos(P.a), f = dx * fx + dz * fz, l = dx * fz - dz * fx; if (f > .2 && f < 3.6 && Math.abs(l) < .85) { let k = l < 0 ? -1 : 1; if (tapado(p.x + fz * k, p.z - fx * k, .4)) k = -k; p.sx = fz * k * 3.4; p.sz = -fx * k * 3.4; p.salto = .32; p.saltoF = false; if (Math.random() < .12) bubble(p, pick(DICHOS.aparta)); return true; }
  }
  return false;
}

/* ---------- la vida de cada día ---------- */
const PARADA = { reloj: 'reloj', come: 'come', movil: 'movil', escaparate: 'escaparate', apoyado: 'apoyado', foto: 'graba', mapa: 'mapa', entrega: 'entrega', vigila: 'jarras' };
function cambiaMotivo(p, m) { const v = p.vida, o = HABITANTES[p.oficio].motivos; v.m = m && Math.random() < .6 ? m : pesa(Object.entries(o)); }
// devuelve 'fuera' cuando la persona ha entrado en un portal, un bar o el metro
function vive(p, dt) {
  const v = p.vida, M = MOTIVOS[v.m]; if (!v.sitio) v.sitio = sitioDe(p); if (!v.ritmo) v.ritmo = rand(...M.ritmo) * (1 + (rasgos(p).prisa - .5) * .25);
  if (v.voz < T && !P.inside && Math.hypot(p.x - P.x, p.z - P.z) < 9) { v.voz = T + rand(35, 80); if (Math.random() < .5) bubble(p, pick(M.dice)); }
  if (v.t > 0) return parado(p, dt);
  if (!v.ruta.length && !v.para) { traza(p); if (!v.ruta.length && !v.para) { v.sitio = null; p.speed = 0; return; } }
  const q = v.ruta[v.i];
  if (!q) { const k = v.para ? v.para.k : 'movil'; if (k === 'entra') return 'fuera'; if (peds.some(o => o !== p && dist(o, p) < 1.1 && !(o.speed > .3))) { v.ruta = []; v.i = 0; v.para = null; return; } v.t = v.t0 = rand(...M.dura); v.k = k; v.gira = v.para && v.para.dentro ? Math.atan2(-v.para.e.dz * v.para.s, v.para.e.dx * v.para.s) + (/apoyado|come|movil/.test(k) ? Math.PI : 0) : null; if (k === 'come') coge(p, 'bocadillo'); if (k === 'mapa') coge(p, 'mapa'); return; }
  if (q.sem && !v.pasa) {      // hay semáforo: se espera en la acera, mirando enfrente, hasta que se pone en verde
    pidePaso(q.sem); if (!pasoAbierto(q.sem)) { p.speed = 0; p.a += angDiff(Math.atan2(q.x - p.x, q.z - p.z), p.a) * Math.min(1, dt * 4); p.pose = v.m === 'prisa' && Math.sin(T * .7 + p.phase * 3) > .5 ? 'reloj' : p.phase % 1 < .35 ? 'movil' : 'relajado'; return; } v.pasa = true; v.cruza = q.sem;
  } else if (q.cruce && !v.pasa) { if (cars.some(c => Math.abs(c.v) > 3 && Math.hypot(c.x - p.x, c.z - p.z) < 8 + Math.abs(c.v)) || (wanted && Math.hypot(P.x - p.x, P.z - p.z) < 30)) { p.speed = 0; v.espera = (v.espera || 0) + dt; if (v.espera < 7) { p.pose = 'relajado'; return; } } v.pasa = true; v.espera = 0; }
  const d = guia(p, q.x, q.z, v.ritmo * (q.sem ? 1.4 : q.cruce ? 1.25 : 1), dt); p.pose = v.lleva && v.lleva.k === 'caja' ? 'caja' : v.m === 'prisa' && Math.sin(T * .35 + p.phase * 3) > .93 ? 'reloj' : v.m === 'aburrimiento' && p.phase % 1 < .4 ? 'movil' : null;
  if (d < (q.puerta ? 1.3 : q.borde ? .45 : .85)) { v.i++; v.pasa = false; v.cruza = null; } else if (p.atasco > 2) { p.atasco = 0; v.cruza = null; v.pasa = false; v.ruta = []; v.para = null; if (v.sitio && v.sitio.e) v.sitio.dir *= -1; v.sitio = Math.random() < .5 ? sitioDe(p) : v.sitio; }
}
function parado(p, dt) {
  const v = p.vida; v.t -= dt; p.speed = 0; if (v.gira !== null && v.gira !== undefined) p.a += angDiff(v.gira, p.a) * Math.min(1, dt * 5); else if (v.k === 'vigila') p.a += Math.sin(T * .4 + p.phase) * .5 * dt;
  p.pose = v.con ? (Math.sin(T * .55 + v.turno) > 0 ? 'habla' : 'relajado') : PARADA[v.k] || 'relajado'; p.poseK = 1 - v.t / v.t0;
  if (v.con) { const o = v.con; if (!peds.includes(o) || o.act || o.flee > 0 || !o.vida || o.vida.con !== p) { v.con = null; v.t = 0; } else { p.a += angDiff(Math.atan2(o.x - p.x, o.z - p.z), p.a) * Math.min(1, dt * 5); if (v.dicho < T && Math.sin(T * .55 + v.turno) > .3 && Math.hypot(p.x - P.x, p.z - P.z) < 9) { v.dicho = T + rand(6, 11); bubble(p, pick(DICHOS.corrillo)); } } }
  if (v.t > 0) return;
  if (v.k === 'entrega' || v.k === 'come' || v.k === 'mapa') suelta(p); if (v.k === 'entrega') { v.sin = (v.sin || 0) + 1; }
  const M = MOTIVOS[v.m]; v.t = 0; v.con = null; v.k = null; v.ruta = []; v.i = 0; v.para = null; v.ritmo = 0; if (M.luego) cambiaMotivo(p, M.luego); if (p.oficio === 'repartidor') coge(p, 'caja');
}
// dos personas sin prisa que se cruzan se paran a hablar
function corrillos() {
  for (const p of peds) { const v = p.vida; if (!v || !v.sitio || v.t > 0 || p.act || p.flee > 0 || p.keep || !MOTIVOS[v.m].charla || v.charlado > T) continue; const o = peds.find(o => o !== p && o.vida && !(o.vida.t > 0) && !o.act && !(o.flee > 0) && !o.keep && !o.agente && MOTIVOS[o.vida.m].charla && !(o.vida.charlado > T) && dist(o, p) < 2.6 && dist(o, p) > .9 && !enCalzada(o.x, o.z)); if (!o || enCalzada(p.x, p.z)) continue;
    const t = rand(9, 17); for (const [a, b, n] of [[p, o, 0], [o, p, Math.PI]]) Object.assign(a.vida, { t, t0: t, k: 'charla', con: b, turno: n, dicho: T + rand(.3, 4), gira: null, charlado: T + 90 }); return; }
}
function retoma(p) { const v = p.vida; if (!v) return; v.ruta = []; v.i = 0; v.para = null; v.t = 0; v.con = null; v.sitio = null; v.pasa = false; v.cruza = null; }
const motivoDe = p => p.vida && MOTIVOS[p.vida.m];

/* ---------- posturas propias ---------- */
const sn = Math.sin;
escucha('montar', () => Object.assign(POSES, {
  reloj: () => ({ aL: [-.95, .35], eL: [-1.5, .35], nod: .32, tw: .12 }), movil: (t, n) => ({ aR: [-.62, -.12], eR: [-1.62 + .05 * sn(t * 5 + n)], nod: .36, kL: .14, hip: .04 * sn(t * .4 + n) }),
  escaparate: (t, n) => ({ aR: [.42, -.2], eR: [-.75, -.5], aL: [.42, .2], eL: [-.75, .5], lean: .07 + .05 * sn(t * .6 + n), nod: .08 * sn(t * .8 + n), tilt: .1 * sn(t * .5) }), apoyado: (t, n) => ({ aR: [-.5, .02], eR: [-1.05, -1.25], aL: [-.42, -.02], eL: [-1.12, 1.25], lean: -.12, lL: -.42, kL: .95, nod: .05 * sn(t * .7 + n) }),
  come: (t, n) => { const m = Math.max(0, sn(t * 1.3 + n)); return { aR: [-.7 - .45 * m, -.1], eR: [-1.25 - .75 * m], nod: .12 + .05 * sn(t * 9) * (1 - m), aL: [.05, -.1], eL: [-.3], kR: .12 }; }, mapa: (t, n) => ({ aR: [-.95, -.05], eR: [-1.0], aL: [-.95, .05], eL: [-1.0], nod: sn(t * .8 + n) > .4 ? -.12 : .32, tw: .3 * sn(t * .5 + n) }),
  caja: () => ({ aR: [-.72, -.22], eR: [-1.05], aL: [-.72, .22], eL: [-1.05], lean: -.04 }), entrega: (t, n, k) => k < .35 ? { aR: [-.72, -.2], eR: [-1.05], aL: [-1.7 + .1 * sn(t * 14), 0], eL: [-.35] } : { aR: [-1.05, -.1], eR: [-.55], aL: [-1.05, .1], eL: [-.55], nod: .1 * sn(t * 4), lean: .06 },
  aparta: (t) => ({ aR: [-1.3, .7], eR: [-.6], aL: [-1.1, -.8], eL: [-.5], lean: -.2, nod: -.15, tw: .2 }), senala: (t, n) => ({ aR: [-1.5 + .05 * sn(t * 6 + n), .1], eR: [-.1], aL: [-1.9, .2], eL: [-2], lean: -.05 }), socorre: (t) => ({ aR: [-1.05 + .1 * sn(t * 5), .1], eR: [-.4], aL: [-1.05 - .1 * sn(t * 5), -.1], eL: [-.4], lean: .4, nod: .3, lL: -1.55, lR: -.35, kL: 1.7, kR: 1.75, down: .46 }),
}));

export { corrillos, eligeOficio, enCalzada, esquiva, guia, motivoDe, nace, rasgos, retoma, separa, tapado, vestir, vive };
