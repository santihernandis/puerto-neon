/* Farolas, baches y badenes de las calles. */
import { scene } from '../motor/escena.js';
import { Batch, M, partsMat, seeded } from '../motor/gfx.js';
import { lampSpots } from '../motor/luces.js';
import { EDGES, edgePt, isWater, nearestEdge } from './madrid.js';
import { near } from '../motor/colisiones.js';
const PLAZAS = [[-4, -14, 28, 6], [-74, 50, 22, 14], [-160, -190, 22, 11], [344, 30, 26, 6], [344, 120, 28, 30], [-256, -86, 22, 9], [-222, -22, 5, 30], [306, -246, 14, 14]];
// pie, brazo hacia (hx, hz) y farolillo colgado: el brazo sigue la calle aunque vaya en diagonal
function farola(props, px, pz, hx, hz) {
  const C = '#27312d', L = Math.hypot(hx - px, hz - pz), a = Math.atan2(hx - px, hz - pz);
  props.cyl(px, .12, pz, .26, .3, .24, C, 8); props.cyl(px, .5, pz, .13, .2, .6, C, 8); props.cyl(px, 2.75, pz, .055, .085, 4.6, C, 7); props.ball(px, 5.1, pz, .1, .12, .1, C, 6);
  const barra = (y, h, l, m, inc) => { const g = new THREE.BoxGeometry(.055, h, l); if (inc) g.rotateX(inc); g.translate(0, y, m); g.rotateY(a); g.translate(px, 0, pz); props.add(g, C); };
  barra(5, .07, L + .1, L / 2); barra(4.72, .05, L * .62, L * .27, .55);
  props.cyl(hx, 4.93, hz, .02, .02, .14, C, 5); props.cyl(hx, 4.82, hz, .05, .24, .12, C, 6); props.cyl(hx, 4.39, hz, .11, .08, .06, C, 6); lampSpots.push([hx, hz]);
}
function farolasPlaza() {
  const B = new Batch(), poste = (x, z) => {
    if (isWater(x, z) || near(x, z).some(s => x > s.x0 - 1.2 && x < s.x1 + 1.2 && z > s.z0 - 1.2 && z < s.z1 + 1.2) || lampSpots.some(l => Math.hypot(l[0] - x, l[1] - z) < 13)) return; const e = nearestEdge(x, z); if (!e.e.ped && e.d < e.e.hw + .6) return;
    const C = '#27312d', y0 = lampSpots.length; B.cyl(x, .12, z, .26, .3, .24, C, 8); B.cyl(x, .5, z, .13, .2, .6, C, 8); B.cyl(x, 2.5, z, .055, .085, 3.9, C, 7); B.cyl(x, 4.39, z, .13, .07, .1, C, 6); B.cyl(x, 4.84, z, .04, .24, .14, C, 6); lampSpots.push([x, z]);
  };
  for (const [x, z, w, d] of PLAZAS) if (x !== 344) for (let i = -w + 2; i <= w - 1; i += 15) for (let j = -d + 1; j <= d; j += Math.max(8, Math.min(15, d * 2 - 2))) poste(x + i, z + j);
  for (const e of EDGES) if (e.ped) for (let t = 8, k = 0; t < e.len - 5; t += 19, k++) { const p = edgePt(e, t, (k % 2 ? 1 : -1) * (e.hw - .6)); poste(p.x, p.z); }
  if (B.p.length) scene.add(B.chunks ? B.chunks(M(partsMat), false) : B.mesh(M(partsMat), false, false));
}

const BACHES = [];       // {x, z, dx, dz, hw, lado, h}: franja que cruza la calle (o solo un carril)
function pintaBaches(marks, walk, e, a, z) {
  if (z - a < 34) return; const pon = (t, lado, hw, h) => { const p = edgePt(e, t, 0); BACHES.push({ x: p.x, z: p.z, dx: e.dx, dz: e.dz, lado, hw, h }); return p; };
  // badén pintado a media calle y socavones en los carriles
  const m = (a + z) / 2 + 3; pon(m, 0, e.hw, 1); for (let k = -e.hw + .15, i = 0; k < e.hw - .3; k += .8, i++) for (const [t0, t1, y] of [[-.55, -.2, .075], [-.2, .2, .1], [.2, .55, .075]]) { const q = [[t0, k], [t0, k + .8], [t1, k + .8], [t1, k]].map(([t, s]) => { const p = edgePt(e, m + t, Math.min(s, e.hw - .15)); return [p.x, Math.abs(t) > .3 ? .052 : y, p.z]; }); marks.quad(q[0], q[1], q[2], q[3], [[0, 0], [1, 0], [1, 1], [0, 1]], i % 2 ? '#e3b52e' : '#2a2a2c'); }
  for (const [f, s] of [[.24, 1], [.78, -1]]) { const t = a + (z - a) * f, l = s * e.hw * .48, r = seeded(Math.round(t * 7 + e.len)); if (z - a < 60 && s < 0) continue; pon(t, -l, 1.5, .85); const c = edgePt(e, t, l), n = 15, P2 = k => { const g = k / n * 6.283, R = .4 + ((k % n) * 37 % 10) * .018; return [c.x + Math.cos(g) * R * 1.2, .05, c.z + Math.sin(g) * R]; }; for (let k = 0; k < n; k++) for (const [q, col, y] of [[2.1, '#3b3a3a', .044], [1.28, '#6d6a66', .047], [1, '#232325', .052]]) { const A = P2(k), B = P2(k + 1), g = v => [c.x + (v[0] - c.x) * q, y, c.z + (v[2] - c.z) * q]; const ga = g(A), gb = g(B); marks.quad([c.x, y, c.z], gb, [(ga[0] + gb[0]) / 2, y, (ga[2] + gb[2]) / 2], ga, [[0, 0], [1, 0], [1, 1], [0, 1]], col); } }
}

export { BACHES, PLAZAS, farola, farolasPlaza, pintaBaches };
