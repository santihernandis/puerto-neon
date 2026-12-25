/* Choques: masas, chapa que se abolla donde recibe el golpe, piezas sueltas y motores rotos */
import { clamp, dist, pick, rand, sstep } from '../nucleo/utiles.js';
import { avisa, crime, dropMoney, getOut, hurt, toast } from '../nucleo/eventos.js';
import { P, T, mission, peds } from '../nucleo/estado.js';
import { M, gfx, glassMat } from '../motor/gfx.js';
import { Radio } from '../motor/radio.js';
import { Snd } from '../motor/audio.js';
import { abre, quitaPuertas } from './puertas.js';
import { golpeado } from './conductores.js';
import { empujon, endereza } from './dinamica.js';
import { collide } from '../motor/colisiones.js';
import { burst, particle } from '../motor/efectos.js';
import { throwRider } from './vehiculos.js';
import { PED_COLORS, blastImp, makeNPC } from '../personajes/peatones.js';
import { act, dice, genio, huir, sentir } from '../personajes/gestos.js';
const MASA = { moto: .3, deportivo: .9, furgo: 1.8, blindado: 2.6, jeep: 1.7, tanque: 25, heli: 1.5, helimil: 3, helicarga: 6, reactor: 30, caza: 4 }, masa = c => MASA[c.type] || c.t.masa || 1;
const fina = new WeakMap(), dv = new THREE.Vector3();
// parte los triángulos grandes para que la chapa pueda doblarse; el criterio por arista evita grietas
function tessel(geo, max) {
  if (fina.has(geo)) return fina.get(geo); const src = geo.index ? geo.toNonIndexed() : geo, names = Object.keys(src.attributes), A = names.map(n => src.attributes[n]), size = A.map(a => a.itemSize), W = size.reduce((a, b) => a + b, 0), pi = names.indexOf('position'), off = size.map((_, i) => size.slice(0, i).reduce((a, b) => a + b, 0)), po = off[pi];
  let tris = []; for (let i = 0; i < A[0].count; i += 3) { const t = []; for (let k = 0; k < 3; k++) { const v = new Float32Array(W); A.forEach((a, n) => { for (let q = 0; q < size[n]; q++) v[off[n] + q] = a.array[(i + k) * size[n] + q]; }); t.push(v); } tris.push(t); }
  const len = (a, b) => Math.hypot(a[po] - b[po], a[po + 1] - b[po + 1], a[po + 2] - b[po + 2]), mid = (a, b) => a.map((x, i) => (x + b[i]) / 2);
  for (let pass = 0; pass < 4 && tris.length < 9000; pass++) { const out = []; let any = false; for (const [a, b, c] of tris) { const x = len(a, b) > max, y = len(b, c) > max, z = len(c, a) > max, n = x + y + z; if (!n) { out.push([a, b, c]); continue; } any = true; const ab = x && mid(a, b), bc = y && mid(b, c), ca = z && mid(c, a);
    if (n === 3) out.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]); else if (n === 1) x ? out.push([a, ab, c], [ab, b, c]) : y ? out.push([a, b, bc], [a, bc, c]) : out.push([a, b, ca], [ca, b, c]); else if (!x) out.push([a, b, bc], [a, bc, ca], [ca, bc, c]); else if (!y) out.push([a, ab, ca], [ab, b, c], [ab, c, ca]); else out.push([ab, b, bc], [a, ab, bc], [a, bc, c]); } tris = out; if (!any) break; }
  const g = new THREE.BufferGeometry(); names.forEach((n, i) => { const arr = new Float32Array(tris.length * 3 * size[i]); let o = 0; for (const t of tris) for (const v of t) for (let q = 0; q < size[i]; q++) arr[o++] = v[off[i] + q]; g.setAttribute(n, new THREE.BufferAttribute(arr, size[i])); }); g.computeBoundingSphere(); fina.set(geo, g); return g;
}
// pliegues suaves y continuos: todas las piezas se doblan juntas y no se rasgan
const arruga = (x, y, z) => Math.sin(x * 9 + z * 4 + 1) * Math.cos(z * 8 - y * 5) * .6 + Math.sin(y * 13 + x * 5 - z * 11) * .4;
/* golpe en coordenadas del mundo: punto (x, z), dirección del empujón (nx, nz) y velocidad del impacto */
function dent(c, x, z, nx, nz, sp) {
  if (sp < 5 || c.type === 'tanque' || c.type === 'lancha' || !c.mesh.visible || c.dead || T - (c.dentT || -9) < .12) return; c.dentT = T;
  const u = c.mesh.userData, s = Math.sin(c.a), k = Math.cos(c.a), rx = x - c.x, rz = z - c.z, lx = rx * k - rz * s, lz = rx * s + rz * k, ax = nx * k - nz * s, az = nx * s + nz * k, big = Math.min(1, (sp - 4) / 24), depth = (.1 + big * .5) * (c.type === 'moto' ? .3 : c.t.gun || c.type === 'blindado' ? .5 : 1), R = .8 + big * 1.1, low = gfx.low || gfx.flat;
  // el centro del golpe se pega a la carrocería
  const hw = c.type === 'moto' ? .35 : c.t.m ? c.t.m.W / 2 : 1, hl = c.type === 'moto' ? 1 : c.t.m ? c.t.m.L : 2.25, cx = clamp(lx, -hw, hw), cz = clamp(lz, -hl, hl), cy = .75;
  if (!u.golpes) u.golpes = { orig: [], n: 0 }; const G = u.golpes; if (G.n++ > 14) return;
  const parts = c.mesh.children.filter(o => o.isMesh && o.geometry && [u.paint, u.detail[0], u.fx[0], u.atras].includes(o) || (o.isMesh && o.material === M(glassMat)));
  for (const o of parts) {
    if (!o.userData.rota) { G.orig.push([o, o.geometry]); o.geometry = (o === u.paint ? tessel(o.geometry, low ? .7 : .34) : o.geometry).clone(); o.userData.rota = true; }
    const p = o.geometry.attributes.position, n = o.geometry.attributes.normal, col = o.geometry.attributes.color, moved = new Uint8Array(p.count), pa = p.array;
    for (let i = 0; i < p.count; i++) { const X = pa[i * 3], Y = pa[i * 3 + 1], Z = pa[i * 3 + 2], d = Math.hypot(X - cx, (Y - cy) * .8, Z - cz) / R; if (d >= 1) continue; const w = (1 - d * d) ** 2, f = depth * w, j = arruga(X, Y, Z) * f * .3; pa[i * 3] = X + ax * (f + j); pa[i * 3 + 1] = Y + (Math.abs(az) * f * .3 * sstep(.75, .95, Y) * sstep(1.25, 1, Y)) + j * .35; pa[i * 3 + 2] = Z + az * (f + j); if (w > .06) moved[i] = 1; if (col && o === u.paint && w > .25) { const m = 1 - .32 * w * big; for (let q = 0; q < 3; q++) col.array[i * 3 + q] *= m; } }
    // caras dobladas con su propia normal: así se ve el pliegue
    if (!o.geometry.index) for (let i = 0; i < p.count; i += 3) { if (!(moved[i] || moved[i + 1] || moved[i + 2])) continue; const a = i * 3, ux = pa[a + 3] - pa[a], uy = pa[a + 4] - pa[a + 1], uz = pa[a + 5] - pa[a + 2], vx = pa[a + 6] - pa[a], vy = pa[a + 7] - pa[a + 1], vz = pa[a + 8] - pa[a + 2]; dv.set(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx).normalize(); if (dv.x * n.array[a] + dv.y * n.array[a + 1] + dv.z * n.array[a + 2] < 0) dv.negate(); for (let q = 0; q < 3; q++) { const b = a + q * 3; n.array[b] = n.array[b] * .5 + dv.x * .5; n.array[b + 1] = n.array[b + 1] * .5 + dv.y * .5; n.array[b + 2] = n.array[b + 2] * .5 + dv.z * .5; } }
    p.needsUpdate = n.needsUpdate = true; if (col) col.needsUpdate = true;
  }
  if (sp > 11) {      // rueda torcida, faro roto y trozos por el suelo
    let best = null, bd = 9; for (const w of u.wheels) { const d = Math.hypot(w.position.x - cx, w.position.z - cz); if (d < bd) { bd = d; best = w; } } if (best && bd < 1.5) { best.rotation.z = clamp(best.rotation.z + (cx > 0 ? -1 : 1) * big * .3, -.35, .35); if (!best.userData.x) best.userData.x = [best.position.x, best.position.z]; best.position.z -= Math.sign(cz) * big * .14; }
    if (cz > 1.4 && sp > 17) c.tuerto = true; if (cz > .6 && c.type !== 'moto') c.tira = clamp((c.tira || 0) + (cx > 0 ? -1 : 1) * big * .09, -.16, .16);      // rueda torcida: el coche se va hacia ese lado
    if (!low || sp > 18) for (let i = 0; i < 4 + big * 7; i++) particle(x + rand(-.4, .4), c.y + rand(.5, 1.1), z + rand(-.4, .4), pick([c.color, '#cfe4ea', '#2a2c2e', '#cfe4ea']), rand(.06, .2), nx * rand(1, 5) + rand(-3, 3), rand(2, 5), nz * rand(1, 5) + rand(-3, 3), rand(.6, 1.1), 14);
  }
}
function repair(c) { const u = c.mesh.userData; c.hp = c.t.hp; c.burn = 0; c.ko = false; c.tuerto = false; c.tira = 0; endereza(c); if (u.golpes) { for (const [o, g] of u.golpes.orig) { o.geometry.dispose(); o.geometry = g; o.userData.rota = false; } u.golpes = null; } quitaPuertas(c); for (const w of u.wheels) { w.rotation.z = 0; if (w.userData.x) w.position.z = w.userData.x[1]; } }
function dropDents(c) { if (c.puertas) quitaPuertas(c); const g = c.mesh.userData.golpes; if (g) for (const [o] of g.orig) o.geometry.dispose(); }
/* los golpes rompen el motor, pero no hacen estallar el coche: eso queda para balas, fuego y explosivos */
function golpe(c, n, byPlayer) {
  if (c.dead || c.burn || c.ko) return; c.hp -= n; if (c.hp > 0) return; c.hp = 1; c.ko = true; if (c.type === 'blindado' && !c.saqueado) { c.saqueado = true; for (let i = 0; i < 6; i++) dropMoney(c.x + rand(-4, 4), c.z + rand(-4, 4), rand(120, 320) | 0); } if (mission && mission.d.wreck && !c.contado) { c.contado = true; mission.d.wreck(mission); }
  if (c === P.car) toast('Motor roto\nBusca otro coche'); if (c.driver === 'cop' && c.chase && !c.flat) getOut(c); else if (c.driver === 'npc') { c.driver = null; c.ai = null; if (!c.rider && !c.flat) { if (!c.caja) abre(c, 1); const X = c.x + Math.cos(c.a) * 2.3, Z = c.z - Math.sin(c.a) * 2.3, k = makeNPC(X, Z, pick(PED_COLORS), '#333'); collide(k, .5, 0); peds.push(k); genio(k); if (byPlayer && dist(k, P) < 14) { sentir(k, .1, .5); dice(k, 'encara', 'ira'); act(k, 'encara', 5); } else huir(k, true); } }
}
const par = (m, X, Z, nx, nz) => (Z - m.z) * nx - (X - m.x) * nz;      // cuánto hace girar un empujón dado en ese punto
/* choque entre dos vehículos: c llega contra o; devuelve true si ha sido fuerte */
function choque(c, o, { nx, nz, x: X, z: Z }) {
  const mc = masa(c), mo = masa(o), vx = Math.sin(c.a) * c.v - Math.sin(o.a) * o.v, vz = Math.cos(c.a) * c.v - Math.cos(o.a) * o.v, cierre = -(vx * nx + vz * nz); if (cierre < 1.5) return;
  // reparto según masas a lo largo de la línea del golpe, con poco rebote
  const jc = cierre * 1.2 * mo / (mc + mo), jo = cierre * 1.2 * mc / (mc + mo), pc = nx * Math.sin(c.a) + nz * Math.cos(c.a), po = nx * Math.sin(o.a) + nz * Math.cos(o.a); const ac = Math.abs(c.v), ao = Math.abs(o.v);
  c.v += jc * pc; o.v -= jo * po; c.v = clamp(c.v, -Math.max(ac, jc), Math.max(ac, jc)); o.v = clamp(o.v, -Math.max(ao, jo), Math.max(ao, jo));
  { const lc = nx * Math.cos(c.a) - nz * Math.sin(c.a), lo = nx * Math.cos(o.a) - nz * Math.sin(o.a); if (mc < 10) empujon(c, jc * lc); if (mo < 10) empujon(o, -jo * lo); }      // de costado, el golpe levanta el coche
  if (mo < 10) { o.kx = (o.kx || 0) - nx * jo * .5; o.kz = (o.kz || 0) - nz * jo * .5; o.giro = clamp((o.giro || 0) - par(o, X, Z, nx, nz) * jo * .1, -2.4, 2.4); } if (mc < 10) c.giro = clamp((c.giro || 0) + par(c, X, Z, nx, nz) * jc * .06, -1.6, 1.6);      // golpeado en una esquina, gira sobre sí mismo
  if (o === P.car || c === P.car) golpeado(c === P.car ? o : c, cierre);
  if (cierre < 5) return; if (T - (c.golT || -9) < .25 && T - (o.golT || -9) < .25) return; c.golT = o.golT = T;
  const near = dist(c, P) < 60; dent(c, X, Z, nx, nz, cierre * Math.min(1.5, 2 * mo / (mc + mo))); dent(o, X, Z, -nx, -nz, cierre * Math.min(1.5, 2 * mc / (mc + mo)));
  const mine = c === P.car || o === P.car; if (near) { avisa('suceso', cierre > 14 ? 'choqueFuerte' : 'choque', X, Z, { autor: mine }); Snd.crash(cierre / 34 * clamp(1 - dist(c, P) / 60, .15, 1)); burst(X, c.y + .8, Z, ['#ffd166', '#fff', '#c9d6da'], Math.min(12, cierre / 2 | 0), 6, .16); }
  if (!mine) { if (cierre > 9) { golpe(c, (cierre - 8) * .6 * mo / (mc + mo)); golpe(o, (cierre - 8) * .6 * mc / (mc + mo)); } return true; }
  const other = c === P.car ? o : c, me = P.car, culpa = me.v * Math.cos(Math.atan2(other.x - me.x, other.z - me.z) - me.a) > other.v * Math.cos(Math.atan2(me.x - other.x, me.z - other.z) - other.a);
  if (cierre > 7) { golpe(c, (cierre - 6) * 1.5 * mo / (mc + mo), o === P.car); golpe(o, (cierre - 6) * 1.5 * mc / (mc + mo), c === P.car); if (cierre > 12) Radio.event('choque'); if (other.type === 'poli' && other.driver && culpa && cierre > 9) crime(5); }
  if (cierre > 26 && !me.t.big && me.type !== 'moto') hurt((cierre - 26) * .8); return true;
}
// las orugas pasan por encima de cualquier otro vehículo
function aplasta(t, q) {
  if (q.dead || q.flat || q.t.air || Math.abs(t.v) < 3 || Math.cos(Math.atan2(q.x - t.x, q.z - t.z) - t.a) * Math.sign(t.v) < .2) return; q.flat = true; q.mesh.scale.y = .42; q.v = 0; q.kx = q.kz = 0; if (dist(t, P) < 60) Snd.crash(.6); burst(q.x, q.y + .8, q.z, ['#ffd166', '#cfe4ea', q.color], 10, 6, .2);
  if (q.driver === 'cop' && q.chase) getOut(q); golpe(q, 9999, t === P.car); if (t === P.car) crime(q.type === 'poli' ? 8 : 5); if (q.rider) throwRider(q, blastImp(t, q), t === P.car);
}

export { aplasta, choque, dent, dropDents, golpe, repair };
