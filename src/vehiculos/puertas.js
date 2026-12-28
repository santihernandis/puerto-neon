/* Puertas delanteras de verdad: se recortan de la chapa del propio coche la primera vez que se abren, giran en su bisagra y se arrancan si dan con algo.
   lado: 1 el del conductor (izquierda), −1 el otro. Cerradas del todo, el coche vuelve a ser de una pieza. */
import { dist, rand } from '../nucleo/utiles.js';
import { escucha } from '../nucleo/eventos.js';
import { P, cars, input } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { Batch, M, gfx, partsMat } from '../motor/gfx.js';
import { groundH } from '../mundo/world.js';
import { POR_DEFECTO } from './carroceria.js';
import { Snd } from '../motor/audio.js';
import { dentroCoche } from './cajas.js';
import { LISTOS, geoH, lunaClara, matH, pideInterior } from './hechos.js';
import { collide } from '../motor/colisiones.js';
import { burst } from '../motor/efectos.js';
const TROZOS = [], ABIERTA = 1.15, CABINAS = {};
const fichaDe = c => ({ ...POR_DEFECTO, ...c.t.m });
const conPuertas = c => !!(c.t.m && !c.flat && !c.dead);
const vano = c => { const e = fichaDe(c); return { e, z0: e.puertas[0] - .012, z1: e.puertas[1] + .012, y0: e.gy + .1, y1: Math.min(e.roof - .1, e.belt + .62), W: (e.wp || e.W) / 2 }; };      // wp: ancho de la cabina, si la caja es más ancha

/* ---------- recorte ---------- */
// parte un polígono por el plano v[eje] = cota; devuelve [lo que queda por encima, lo que queda por debajo]
function cortaPlano(p, eje, cota) {
  const a = [], b = []; for (let i = 0; i < p.length; i++) {
    const u = p[i], v = p[(i + 1) % p.length], du = u[eje] - cota, dv = v[eje] - cota; if (du >= 0) a.push(u); if (du <= 0) b.push(u);
    if (du * dv < 0) { const k = du / (du - dv), m = u.map((x, j) => x + (v[j] - x) * k); a.push(m); b.push(m); }
  } return [a.length > 2 ? a : null, b.length > 2 ? b : null];
}
const ATR = [['position', 3], ['normal', 3], ['color', 3], ['uv', 2]];
function mallaDe(l) { const g = new THREE.BufferGeometry(), n = ATR.map(() => []); for (const p of l) for (let i = 1; i + 1 < p.length; i++) for (const v of [p[0], p[i], p[i + 1]]) { let o = 0; ATR.forEach(([, k], j) => { for (let q = 0; q < k; q++) n[j].push(v[o++]); }); } ATR.forEach(([a, k], j) => g.setAttribute(a, new THREE.Float32BufferAttribute(n[j], k))); return g; }
function recortaHoja(geo, h, lado) {      // [cuerpo, puerta]
  const G = geo.index ? geo.toNonIndexed() : geo, A = ATR.map(([a]) => G.attributes[a]), fuera = [], hoja = [], n = G.attributes.position.count;
  for (let i = 0; i < n; i += 3) {
    let t = [0, 1, 2].map(k => ATR.flatMap(([, s], j) => { const l = []; for (let q = 0; q < s; q++) l.push(A[j] ? A[j].array[(i + k) * s + q] : j === 2 ? 1 : 0); return l; })); const xs = t.map(v => v[0] * lado), ys = t.map(v => v[1]), zs = t.map(v => v[2]);
    if (Math.max(...xs) < .3 || Math.max(...ys) < h.y0 || Math.min(...ys) > h.y1 || Math.max(...zs) < h.z1 || Math.min(...zs) > h.z0) { fuera.push(t); continue; }
    const u = [1, 2].map(k => [0, 1, 2].map(q => t[k][q] - t[0][q])), nx = u[0][1] * u[1][2] - u[0][2] * u[1][1], ny = u[0][2] * u[1][0] - u[0][0] * u[1][2], nz = u[0][0] * u[1][1] - u[0][1] * u[1][0], L = Math.hypot(nx, ny, nz) || 1, x = (xs[0] + xs[1] + xs[2]) / 3, y = (ys[0] + ys[1] + ys[2]) / 3;
    // el parabrisas, el techo y lo de dentro se quedan en el coche; el retrovisor va con la puerta
    if (x < h.W - .24 && y < h.e.belt - .04 || !(x > h.W - .22 && y < h.e.belt + .07) && x < h.W * .97 && y > h.e.belt - .1 && (Math.abs(ny) / L > .8 || Math.abs(nx) / L < .42)) { fuera.push(t); continue; }
    for (const [eje, cota, signo] of [[2, h.z0, -1], [2, h.z1, 1], [1, h.y0, 1], [1, h.y1, -1]]) { const [mas, menos] = cortaPlano(t, eje, cota), [si, no] = signo > 0 ? [mas, menos] : [menos, mas]; if (no) fuera.push(no); t = si; if (!t) break; }
    if (t) hoja.push(t);
  }
  return [mallaDe(fuera), hoja];
}
// lo que se ve por el vano: suelo, salpicadero, volante, asientos y la otra puerta por dentro
function cabina(c, lado) {
  const k = c.type + lado; if (CABINAS[k]) return CABINAS[k]; const { e, z0, z1, W } = vano(c), b = new Batch(), za = z1 - .45, zd = z0 - .08, zm = (za + zd) / 2, l = zd - za, w = W * 2 - .24, tela = '#34302d', plas = '#1b1c1e', y = e.gy + .16;
  b.box(0, y - .02, zm, w, .04, l, '#23211f'); b.box(-lado * (W - .1), (y + e.belt) / 2, zm, .03, e.belt - y, l, tela); b.box(0, e.roof - .1, (za + Math.min(zd, e.z[1])) / 2, w * .72, .02, Math.min(zd, e.z[1]) - za, '#b9b4aa'); b.box(0, (y + e.belt) / 2, zd, w, e.belt - y, .05, plas); b.box(0, (y + e.roof) / 2 - .1, za, w * .8, e.roof - y - .25, .04, tela);
  b.box(0, e.belt - .07, zd - .16, w, .15, .3, plas); for (const s of [-1, 1]) { const x = s * W * .42; b.box(x, y + .16, zm - .12, W * .56, .2, .5, tela); const g = new THREE.BoxGeometry(W * .54, .56, .13); g.rotateX(-.2); g.translate(x, y + .5, zm - .42); b.add(g, tela); b.box(x, y + .86, zm - .5, W * .28, .14, .08, tela); }
  const v = new THREE.TorusGeometry(.17, .018, 6, 18); v.rotateX(-.4); v.translate(W * .42, e.belt - .02, zd - .38); b.add(v, '#0e0f10'); b.box(0, y + .1, zm, .16, .18, l * .8, plas); return CABINAS[k] = b.geo();
}
/* coche hecho: la puerta ya es una pieza aparte, con su forro, su cristal y su tirador; el cuerpo se dibuja sin ella */
function hojaHecha(c, lado) {
  const u = c.mesh.userData, D = LISTOS[u.hecho], h = vano(c), n = lado > 0 ? 1 : 2, d = c.puertas = c.puertas || { base: [], hojas: {}, hecho: true }, g = new THREE.Group(), B = [h.W - .05, h.z0]; g.position.set(lado * B[0], 0, B[1]); g.rotation.order = 'YXZ';
  const quedan = '012'.replace(n, '').replace(d.hojas[-lado] ? 3 - n : 'x', ''), par = [[u.paint, 'pintura'], [u.glass, 'cristal'], [u.detail[0], 'piezas'], [u.detail[2], 'insignias']], cuelga = (q, m, s) => { const o = new THREE.Mesh(geoH(q, '' + n), m); o.position.set(-lado * B[0], 0, -B[1]); o.castShadow = s; o.userData.comun = true; g.add(o); };
  for (const [o, k] of par) { let b = d.base.find(q => q[0] === o); if (!b) d.base.push(b = [o, o.geometry, false]); cuelga(D.m[k], o.material, k === 'pintura'); o.geometry = b[3] = geoH(D.m[k], quedan); }
  if (!d.cab) { d.cab = new THREE.Group(); c.mesh.add(d.cab); } c.mesh.add(g);
  pideInterior(u.hecho, () => {
    if (c.puertas !== d) return; const m = matH(D, 'interior'); cuelga(D.int.interior, m); d.cab.clear(); for (const [k, p] of [['interior', '012'.split('').filter(x => x === '0' || x !== '' + n && !d.hojas[x === '1' ? 1 : -1]).join('')], ['volante', '012']]) { const o = new THREE.Mesh(geoH(D.int[k], p), m); o.userData.comun = true; d.cab.add(o); }
    if (!gfx.flat) { const v = u.glass.material; if (v !== lunaClara()) d.luna = v; c.mesh.traverse(o => { if (o.material === v) o.material = lunaClara(); }); }
  });
  return d.hojas[lado] = { g, lado, ang: 0, vel: 0, quiere: 0, largo: h.z0 - h.z1, z0: h.z0, x: B[0], y: h.y0, quieto: 0, rota: false };
}
function hoja(c, lado) {
  if (c.mesh.userData.hecho && !c.mesh.userData.paint.userData.rota && (!c.puertas || c.puertas.hecho)) return hojaHecha(c, lado);
  const u = c.mesh.userData, h = vano(c), d = c.puertas = c.puertas || { base: [], hojas: {} }, g = new THREE.Group(), B = [h.W - .05, h.z0]; g.position.set(lado * B[0], 0, B[1]); g.rotation.order = 'YXZ'; const dentro = [];
  for (const o of [u.paint, u.glass, u.detail[0]]) {
    if (!d.base.some(q => q[0] === o)) d.base.push([o, o.geometry, !!o.userData.rota]); const [cuerpo, l] = recortaHoja(o.geometry, h, lado); o.geometry = cuerpo; d.base.find(q => q[0] === o)[3] = cuerpo; if (!l.length) continue;
    const p = l.map(t => t.map(v => { const q = v.slice(); q[0] -= lado * B[0]; q[2] -= B[1]; return q; })), m = new THREE.Mesh(mallaDe(p), o.material); m.castShadow = true; g.add(m);
    if (o !== u.detail[0]) for (const t of p) if (t[0][0] * lado < .09) dentro.push(t.slice().reverse().map(v => { const q = v.slice(); q[0] -= lado * .055; q[3] *= -1; q[4] *= -1; q[5] *= -1; const c_ = o === u.glass ? .03 : v[1] > h.e.belt - .12 ? .012 : .045; q[6] = c_; q[7] = c_ * .94; q[8] = c_ * .86; return q; }));
  }
  const b = new Batch(), al = h.e.belt - h.y0 - .06; for (const z of [-.02, h.z1 - h.z0 + .02]) b.box(-lado * .02, h.y0 + al / 2 + .02, z, .055, al, .03, '#17181a'); b.box(-lado * .02, h.y0 + .02, (h.z1 - h.z0) / 2, .055, .03, h.z0 - h.z1, '#17181a'); b.box(-lado * .1, h.e.belt - .2, (h.z1 - h.z0) * .5, .07, .06, (h.z0 - h.z1) * .55, '#121314');
  const forro = new THREE.Mesh(mallaDe(dentro), M(partsMat)), marco = new THREE.Mesh(b.geo(), M(partsMat)); g.add(forro, marco); if (!d.cab) { d.cab = new THREE.Mesh(cabina(c, lado), M(partsMat)); c.mesh.add(d.cab); } c.mesh.add(g);
  return d.hojas[lado] = { g, lado, ang: 0, vel: 0, quiere: 0, largo: h.z0 - h.z1, z0: h.z0, x: B[0], y: h.y0, quieto: 0, rota: false };
}

/* ---------- abrir, cerrar y quitar ---------- */
function abre(c, lado, cuanto) { if (!conPuertas(c)) return null; const h = c.puertas && c.puertas.hojas[lado] || hoja(c, lado); if (h.rota) return h; if (!h.quiere && dist(c, P) < 30) Snd.crash(.02); h.quiere = cuanto || ABIERTA; h.mano = true; return h; }
function cierra(c, lado) { const h = c.puertas && c.puertas.hojas[lado]; if (h && !h.rota) { h.quiere = 0; h.mano = true; } }
const hojaDe = (c, lado) => c.puertas && c.puertas.hojas[lado];
function tiraHoja(h) { h.g.traverse(o => { if (o.isMesh && !o.userData.comun) o.geometry.dispose(); }); }
// devuelve al coche su chapa de una pieza
function quitaPuertas(c) {
  const d = c.puertas; if (!d) return; for (const [o, geo, rota] of d.base) { if (o.geometry !== geo && !(rota && !o.userData.rota)) { if (!o.geometry.userData.comun) o.geometry.dispose(); o.geometry = geo; } }
  if (d.luna) c.mesh.traverse(o => { if (o.material === lunaClara()) o.material = d.luna; });
  for (const h of Object.values(d.hojas)) if (!h.rota) { c.mesh.remove(h.g); tiraHoja(h); } if (d.cab) c.mesh.remove(d.cab); c.puertas = null;
}
function delCoche(c, x, y, z) { return new THREE.Vector3(x, y, z).applyEuler(c.mesh.rotation).add(c.mesh.position); }
function arranca(c, h, v) {      // se tiraHoja de las bisagras y sigue con la velocidad que llevaba el coche
  h.rota = true; const p = delCoche(c, h.lado * h.x, 0, h.z0); c.mesh.remove(h.g); h.g.position.copy(p); h.g.rotation.set(0, c.a + h.g.rotation.y, 0, 'YXZ'); scene.add(h.g);
  // gira alrededor de su propio centro, no de la bisagra
  for (const m of h.g.children) m.position.set(0, -h.y - .4, h.largo / 2); h.g.position.add(new THREE.Vector3(0, h.y + .4, -h.largo / 2).applyEuler(h.g.rotation));
  TROZOS.push({ g: h.g, h, t: 0, vx: Math.sin(c.a) * v * .55 + Math.cos(c.a) * h.lado * rand(1, 3), vy: rand(2.5, 4.5), vz: Math.cos(c.a) * v * .55 - Math.sin(c.a) * h.lado * rand(1, 3), rx: rand(-6, 6), ry: rand(-5, 5), rz: rand(-7, 7) }); if (TROZOS.length > 6) borraTrozo(0);
  if (dist(c, P) < 50) { Snd.crash(.3); burst(p.x, p.y + .8, p.z, ['#ffd166', '#fff', c.color], 9, 5, .16); }
}
function borraTrozo(i) { const q = TROZOS[i]; scene.remove(q.g); tiraHoja(q.h); TROZOS.splice(i, 1); }
escucha('vida', dt => {
  for (let i = TROZOS.length - 1; i >= 0; i--) {
    const q = TROZOS[i], p = q.g.position, r = q.g.rotation; q.t += dt; if (q.t > 40 || dist(p, P) > 140) { borraTrozo(i); continue; } if (q.para) continue; const suelo = groundH(p.x, p.z) + .1;
    q.vy -= 18 * dt; p.x += q.vx * dt; p.y += q.vy * dt; p.z += q.vz * dt; r.x += q.rx * dt; r.y += q.ry * dt; r.z += q.rz * dt; if (collide(p, .3, p.y)) { q.vx *= -.3; q.vz *= -.3; }
    if (p.y < suelo) { p.y = suelo; if (q.vy < -2.5) Snd.crash(.05); q.vy *= -.3; const k = Math.exp(-5 * dt); q.vx *= k; q.vz *= k; q.rx *= .6; q.ry *= k; q.rz *= .6; const tumbada = Math.round((r.z - Math.PI / 2) / Math.PI) * Math.PI + Math.PI / 2; r.z += (tumbada - r.z) * Math.min(1, dt * 9); r.x += (Math.round(r.x / Math.PI) * Math.PI - r.x) * Math.min(1, dt * 9); if (Math.hypot(q.vx, q.vz) < .15 && Math.abs(q.vy) < .8 && Math.abs(r.z - tumbada) < .03) q.para = true; }
  }
});

/* ---------- cada fotograma ---------- */
function puertasCoche(c, dt) {
  const d = c.puertas, mio = c === P.car, gas = mio && (input.a || input.y < -.55); let quedan = 0;
  for (const h of Object.values(d.hojas)) {
    if (h.rota) { quedan++; continue; }
    // quien conduce la cierra en cuanto levanta el pie; mientras acelera, va tiraHoja y el aire y las curvas la mueven
    if (mio && !P.ocio) { h.quieto = gas ? 0 : h.quieto + dt; if (gas) h.mano = false; else if (h.quieto > .3) { h.quiere = 0; h.mano = true; } }
    if (h.mano) h.vel += ((h.quiere - h.ang) * 70 - h.vel * 13) * dt; else h.vel += ((.85 - h.ang) * 9 - h.vel * 2.2 - Math.abs(c.v) * h.ang * .22 - (c.al || 0) * h.lado * .28 - (c.ac || 0) * .12) * dt;
    h.ang += h.vel * dt; if (h.ang > 1.3) { h.ang = 1.3; h.vel *= -.3; } if (!h.mano && h.ang < .12) { h.ang = .12; h.vel = Math.abs(h.vel) * .4; }
    if (h.mano && !h.quiere && h.ang < .025) { h.ang = 0; h.vel = 0; if (!h.cerrada && dist(c, P) < 30) Snd.crash(.06); h.cerrada = true; } else { h.cerrada = false; quedan++; }
    h.g.rotation.y = -h.lado * h.ang; if (h.ang < .3) continue;
    for (const k of [.55, 1]) {      // la hoja abierta choca con lo que encuentra
      const p = delCoche(c, h.lado * (h.x + Math.sin(h.ang) * h.largo * k), 0, h.z0 - Math.cos(h.ang) * h.largo * k), q = { x: p.x, z: p.z }, o = cars.find(m => m !== c && Math.abs(m.y - c.y) < 1.5 && Math.abs(m.x - p.x) < 5 && Math.abs(m.z - p.z) < 5 && dentroCoche(m, p.x, p.z, .04)), v = Math.max(Math.abs(c.v), o ? Math.abs(o.v) : 0);
      if (!o && !collide(q, .05, c.y + .5)) continue; if (v > 3.5) { arranca(c, h, c.v); break; } h.ang = Math.max(.02, h.ang - .06); h.vel = Math.min(0, h.vel); if (h.mano && h.quiere) h.quiere = Math.max(.45, h.ang); }
  }
  // cerradas todas y sin abolladuras nuevas, vuelve la chapa entera
  if (!quedan && d.base.every(([o, , , cuerpo]) => o.geometry === cuerpo)) quitaPuertas(c);
}

export { abre, cierra, conPuertas, delCoche, puertasCoche, quitaPuertas, vano };
