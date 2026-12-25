/* Transeúntes de media distancia: cuerpos sencillos que se dibujan todos en cinco órdenes. Pasean por las aceras,
   corren si oyen un tiro y, cuando el jugador se acerca, se convierten en vecinos de verdad con la misma ropa. */
import { angDiff, pick, rand } from '../nucleo/utiles.js';
import { escucha } from '../nucleo/eventos.js';
import { BAJOS, TELAS } from '../contenido/habitantes.js';
import { P, camYaw, peds } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { alturaDe } from '../motor/relieve.js';
import { Batch, Q, gfx, lin, lowOf, partsMat } from '../motor/gfx.js';
import { andaPor, edgePt } from '../mundo/madrid.js';
import { alrededor, gentio, makeNPC } from './peatones.js';
import { eligeOficio, nace, tapado } from './vida_calle.js';

const FIG = { l: [], torso: null, cara: null, piernas: [], t: 0, listo: false, nuevo: true, x: 0, z: 0 }, PIEL_F = ['#e8b796', '#c98d66', '#8d5a3b', '#f0c6a8', '#6b4229'];
const TOPE_F = { alta: [110, 135, 26], media: [90, 95, 18], baja: [56, 62, 14], minima: [34, 44, 10] };      // cuántos, hasta dónde y a qué distancia pasan a ser de verdad
function cuerpos() {
  const hecho = (f, n) => { const b = new Batch(); f(b); const m = new THREE.InstancedMesh(b.geo(), lowOf(partsMat), n); m.setColorAt(0, lin('#fff')); m.count = 0; m.frustumCulled = false; m.matrixAutoUpdate = false; scene.add(m); return m; }, N = 110, W = '#ffffff';
  FIG.torso = hecho(b => { b.cyl(0, 1.2, 0, .2, .16, .56, W, 7); b.ball(0, 1.45, 0, .22, .1, .13, W, 7); for (const s of [-1, 1]) b.cyl(s * .25, 1.2, 0, .055, .045, .52, W, 5); }, N);
  FIG.cara = hecho(b => { b.ball(0, 1.68, .01, .1, .13, .11, W, 8); b.ball(0, 1.73, -.025, .108, .11, .115, '#2a1c14', 8); for (const s of [-1, 1]) b.ball(s * .25, .9, 0, .045, .06, .045, W, 5); }, N);
  for (const k of [0, .28, -.28]) FIG.piernas.push(hecho(b => { for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(.095, .06, .92, 6); g.translate(0, -.46, 0); g.rotateX(s * k); g.translate(s * .09, .95, 0); b.add(g, W); b.box(s * .09, .05, .05 - Math.sin(s * k) * .85, .1, .08, .24, '#33302c'); } }, N));
  FIG.listo = true;
}
/* ---------- quién hay y dónde ---------- */
function coloca(f, cerca) {
  const c = alrededor().calles, [, D, R] = TOPE_F[gfx.quality]; if (!c.length) return false;
  for (let i = 0; i < 8; i++) {
    const [e, t0, t1] = pick(c), a = Math.max(t0, e.a.cl + 1), b = Math.min(t1, e.len - e.b.cl - 1); if (b - a < 8) continue; const t = rand(a, b), s = Math.random() < .5 ? 1 : -1, l = rand(-1, 1), q = edgePt(e, t, s * andaPor(e, l)), d = Math.hypot(q.x - P.x, q.z - P.z);
    if (d > D || d < R + 4 || (!cerca && d < D * .7 && Math.abs(angDiff(Math.atan2(q.x - P.x, q.z - P.z), camYaw)) < .9) || tapado(q.x, q.z, .4)) continue;
    return Object.assign(f, { e, t, s, l, dir: Math.random() < .5 ? 1 : -1, v: rand(1.05, 1.6), x: q.x, z: q.z, fase: rand(0, 6), prisa: 0, camisa: pick(TELAS), pants: pick(BAJOS), piel: pick(PIEL_F), k: rand(.94, 1.05) });
  }
  return false;
}
function deVerdad(f) {      // el transeúnte pasa a ser un vecino completo, con su misma ropa y su mismo paso
  const p = makeNPC(f.x, f.z, f.camisa, f.pants); nace(p, eligeOficio(), { e: f.e, s: f.s, l: f.l, dir: f.dir }); p.a = Math.atan2(f.e.dx * f.dir, f.e.dz * f.dir); p.mesh.rotation.y = p.a; if (f.prisa > 0) p.flee = f.prisa; peds.push(p);
}
const figM = new THREE.Matrix4(), figQ = new THREE.Quaternion(), figV = new THREE.Vector3(), figS = new THREE.Vector3(), EJE_Y = new THREE.Vector3(0, 1, 0);
function vidaTranseuntes(dt) {
  if (!FIG.listo) cuerpos(); if (Math.hypot(P.x - FIG.x, P.z - FIG.z) > 60) { FIG.l = []; FIG.nuevo = true; } FIG.x = P.x; FIG.z = P.z; const T_ = TOPE_F[gfx.quality], n = P.inside || P.y > 60 ? 0 : Math.min(T_[0], Math.round(T_[0] * gentio() / Q().peds)), R = T_[2] + (P.car ? Math.min(14, Math.abs(P.car.v) * .5) : 0), tope = gentio() * 1.35;
  for (let i = 0; i < (FIG.nuevo ? 40 : 3) && FIG.l.length < n; i++) { const f = coloca({}, FIG.nuevo); if (f) FIG.l.push(f); } if (FIG.l.length > n) FIG.l.length = n; if (FIG.l.length >= n) FIG.nuevo = false;
  for (let i = FIG.l.length - 1; i >= 0; i--) {
    const f = FIG.l[i], d = Math.hypot(f.x - P.x, f.z - P.z), punta = P.zoom && Math.abs(angDiff(Math.atan2(f.x - P.x, f.z - P.z), camYaw)) < .12;
    if (d > T_[1] + 12) { if (!coloca(f)) { FIG.l.splice(i, 1); } continue; }
    if (d < R || punta) { if (peds.length < tope) deVerdad(f); FIG.l.splice(i, 1); continue; }
    if (f.prisa > 0) f.prisa -= dt; const v = f.prisa > 0 ? 4.6 : f.v; f.t += v * f.dir * dt; f.fase += v * dt * 2.1; const a = f.e.a.cl, b = f.e.len - f.e.b.cl; if (f.t < a) { f.t = a; f.dir = 1; } if (f.t > b) { f.t = b; f.dir = -1; } const q = edgePt(f.e, f.t, f.s * andaPor(f.e, f.l)); f.x = q.x; f.z = q.z;
  }
}
function pintaTranseuntes(cam) {
  if (!FIG.listo) return; const n = [0, 0, 0], L = FIG.l; let c = 0;
  const e = cam.matrixWorld.elements, h = Math.hypot(e[8], e[10]) || 1; if (!P.inside) for (const f of L) { const X = f.x - cam.position.x, Z = f.z - cam.position.z; if (-(X * e[8] + Z * e[10]) < h * Math.hypot(X, Z) * .3) continue; figM.compose(figV.set(f.x, alturaDe(f.x, f.z) + .02 + Math.abs(Math.sin(f.fase)) * .025, f.z), figQ.setFromAxisAngle(EJE_Y, Math.atan2(f.e.dx * f.dir, f.e.dz * f.dir)), figS.setScalar(f.k)); FIG.torso.setMatrixAt(c, figM); FIG.torso.setColorAt(c, lin(f.camisa)); FIG.cara.setMatrixAt(c, figM); FIG.cara.setColorAt(c++, lin(f.piel)); const s = Math.sin(f.fase), j = s > .4 ? 1 : s < -.4 ? 2 : 0; FIG.piernas[j].setMatrixAt(n[j], figM); FIG.piernas[j].setColorAt(n[j]++, lin(f.pants)); }
  [[FIG.torso, c], [FIG.cara, c], ...FIG.piernas.map((p, i) => [p, n[i]])].forEach(([m, k]) => { m.count = k; m.visible = k > 0; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; });
}
escucha('vida', vidaTranseuntes); escucha('luces', pintaTranseuntes);
// a quien oye un tiro o una explosión le entra prisa por irse
escucha('suceso', (que, x, z) => { if (que !== 'disparo' && que !== 'explosion') return; for (const f of FIG.l) if (Math.hypot(f.x - x, f.z - z) < 85) { f.prisa = rand(6, 12); if ((f.x - x) * f.e.dx * f.dir + (f.z - z) * f.e.dz * f.dir < 0) f.dir *= -1; } });
