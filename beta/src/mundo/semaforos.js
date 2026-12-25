/* Semáforos de los cruces sin glorieta. Cada calle que llega tiene su verde, uno detrás de otro: se alarga si hay cola, se acorta si no viene nadie
   y no cambia hasta que el cruce queda vacío. Diseño propio: poste verde oscuro, caja negra con viseras y, en calles anchas, otra sobre la calzada. */
import { angDiff } from '../nucleo/utiles.js';
import { escucha } from '../nucleo/eventos.js';
import { P, T, cars } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { alturaDe } from '../motor/relieve.js';
import { gfx } from '../motor/gfx.js';
import { destello } from '../motor/luces.js';
import { enVia } from './calzada.js';
import { NODES, carriles, edgePt } from './madrid.js';
const SEM = [], RAYA_SEM = 3.4;      // la raya de parada, por detrás del paso de peatones
const LAMP = { m: null, n: 0, focos: [] }, COLOR = [[1.7, .1, .06], [1.7, .85, .08], [.1, 1.5, .5]], APAGADA = [[.09, .012, .01], [.09, .05, .01], [.01, .07, .03]];
const deCoches = n => n.adj.filter(e => !e.ped && !e.quiet), haciaNodo = (e, n) => e.b === n ? 1 : -1;
function declaraSemaforos() {
  for (const n of Object.values(NODES)) { const l = deCoches(n); if (n.rb || l.length < 2 || l.length < 3 && !(l.some(e => e.uni) && l.filter(e => carriles(e, haciaNodo(e, n))).length > 1)) continue; const brazos = l.map(e => ({ e, dir: haciaNodo(e, n) })).filter(b => carriles(b.e, b.dir)); if (brazos.length < 2) continue; SEM.push(n.sem = { n, brazos, i: SEM.length % brazos.length, f: 'verde', t: 3 + SEM.length % 5, u: -1, visto: '' }); }
}

/* ---------- fases ---------- */
const viene = (s, b, c, lejos) => { if (c.ai) return c.ai.e === b.e && c.ai.dir === b.dir && !c.ai.q.length && Math.hypot(c.x - s.n.x, c.z - s.n.z) < s.n.cl + lejos; if (c !== P.car) return false; const f = (c.x - b.e.a.x) * b.e.dx + (c.z - b.e.a.z) * b.e.dz, o = Math.abs((c.x - b.e.a.x) * b.e.dz - (c.z - b.e.a.z) * b.e.dx); return o < b.e.hw && f > 0 && f < b.e.len && Math.hypot(c.x - s.n.x, c.z - s.n.z) < s.n.cl + lejos && Math.abs(angDiff(c.a, Math.atan2(b.e.dx * b.dir, b.e.dz * b.dir))) < 1.2; };
const cola = (s, b, lejos) => cars.some(c => viene(s, b, c, lejos)), cruceLleno = s => cars.some(c => (c.ai || c === P.car) && Math.hypot(c.x - s.n.x, c.z - s.n.z) < s.n.cl - 1);
function avanza(s) {
  const dt = s.u < 0 || T - s.u > 3 || T < s.u ? 0 : T - s.u; s.u = T; if (!dt) return; s.t += dt; const b = s.brazos[s.i], otros = s.brazos.filter(q => q !== b);
  if (s.f === 'verde') { if (s.t < 5 || s.mira > T) return; s.mira = T + .4; if (s.t > 7 + 3 * carriles(b.e, b.dir) || !cola(s, b, 26)) { if (otros.some(q => cola(s, q, 45))) { s.f = 'ambar'; s.t = 0; } } }
  else if (s.f === 'ambar') { if (s.t > 2.2) { s.f = 'rojo'; s.t = 0; } }
  else if (s.t > 1 && (s.t > 7 || !cruceLleno(s))) { for (let k = 1; k <= s.brazos.length; k++) { const j = (s.i + k) % s.brazos.length; if (k === s.brazos.length || cola(s, s.brazos[j], 45)) { s.i = j; break; } } s.f = 'verde'; s.t = 0; }
}
// lo que ve quien llega por la calle e: 'verde', 'ambar' o 'rojo'; sin semáforo, null
function luzDe(n, e) { const s = n.sem; if (!s) return null; avanza(s); return s.brazos[s.i].e === e ? s.f : 'rojo'; }

/* ---------- postes ---------- */
function construyeSemaforos(props) {
  declaraSemaforos(); const C = '#1f3a30', N = '#141617';
  for (const s of SEM) s.brazos.forEach((b, j) => {
    const { e, dir } = b, t = dir > 0 ? e.len - s.n.cl - RAYA_SEM : s.n.cl + RAYA_SEM, a = Math.atan2(e.dx * dir, e.dz * dir), sn = Math.sin(a), cs = Math.cos(a); let lado = dir, p = edgePt(e, t, dir * (e.hw + .75)); if (enVia(p.x, p.z, .2)) { lado = -dir; p = edgePt(e, t, lado * (e.hw + .75)); }
    props.cyl(p.x, .1, p.z, .15, .19, .2, C, 8); const caja = (x, y, z) => {
      const g = new THREE.BoxGeometry(.34, .98, .24); g.translate(0, y, 0); g.rotateY(a); g.translate(x, 0, z); props.add(g, N);
      for (let k = 0; k < 3; k++) { const Y = y + .3 - k * .3, v = new THREE.CylinderGeometry(.135, .135, .2, 8, 1, true, Math.PI / 2, Math.PI); v.rotateX(Math.PI / 2); v.translate(0, Y, -.21); v.rotateY(a); v.translate(x, 0, z); props.add(v, N); }
      LAMP.focos.push({ s, j, x: x - sn * .125, z: z - cs * .125, y, a });
    };
    if (carriles(e, dir) > 1 && !e.trees) { const L = Math.min(4.2, e.hw * .5), h = edgePt(e, t, lado * (e.hw + .75 - L)); props.cyl(p.x, 2.75, p.z, .065, .09, 5.3, C, 8); const g = new THREE.BoxGeometry(.08, .08, L); g.translate(0, 5.35, L / 2); g.rotateY(Math.atan2(h.x - p.x, h.z - p.z)); g.translate(p.x, 0, p.z); props.add(g, C); caja(h.x, 4.95, h.z); } else props.cyl(p.x, 1.5, p.z, .06, .085, 2.8, C, 8);
    caja(p.x - sn * .16, 2.75, p.z - cs * .16);
  });
}
escucha('relieve', () => {
  const l = LAMP.focos; if (!l.length || LAMP.m) return; const m = LAMP.m = new THREE.InstancedMesh(new THREE.CircleGeometry(.112, 12), new THREE.MeshBasicMaterial({ toneMapped: false }), l.length * 3), M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), u = new THREE.Vector3(1, 1, 1);
  l.forEach((f, i) => { f.h = alturaDe(f.x, f.z) + f.y; q.setFromEuler(e.set(0, f.a + Math.PI, 0)); for (let k = 0; k < 3; k++) { m.setMatrixAt(i * 3 + k, M4.compose(v.set(f.x, f.h + .3 - k * .3, f.z), q, u)); m.setColorAt(i * 3 + k, new THREE.Color(...APAGADA[k])); } });
  m.frustumCulled = false; m.matrixAutoUpdate = false; m.userData.fijo = true; scene.add(m); pintaLuces(true);
});
const cual = f => f.s.i !== f.j ? 0 : f.s.f === 'verde' ? 2 : f.s.f === 'ambar' ? 1 : 0, cL = new THREE.Color();
function pintaLuces(todo) {
  let hay = false; LAMP.focos.forEach((f, i) => { const k = cual(f); if (!todo && f.k === k) return; f.k = k; hay = true; for (let j = 0; j < 3; j++) LAMP.m.setColorAt(i * 3 + j, cL.setRGB(...(j === k ? COLOR : APAGADA)[j])); }); if (hay) LAMP.m.instanceColor.needsUpdate = true;
}
escucha('vida', dt => { if (!LAMP.m || (LAMP.n -= dt) > 0) return; LAMP.n = .15; for (const s of SEM) if (Math.hypot(s.n.x - P.x, s.n.z - P.z) < 330) avanza(s); pintaLuces(); });
escucha('luces', (cam, t, dentro) => {      // de noche, el halo de la luz encendida
  if (dentro || gfx.night < .1) return; const c = cam.position; for (const f of LAMP.focos) { const X = c.x - f.x, Z = c.z - f.z, d = Math.hypot(X, Z); if (d > 90 || f.h === undefined || -(X * Math.sin(f.a) + Z * Math.cos(f.a)) < d * .25) continue; const k = f.k || 0; destello(f.x - Math.sin(f.a) * .1, f.h + .3 - k * .3, f.z - Math.cos(f.a) * .1, COLOR[k].map(v => v * .6), .035 + .25 / Math.max(d, 4), .5 * gfx.night * Math.min(1, (90 - d) / 25)); }
});

export { construyeSemaforos, luzDe };
