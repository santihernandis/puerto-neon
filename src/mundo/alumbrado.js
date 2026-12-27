/* Farolas de las calles. */
import { scene } from '../motor/escena.js';
import { Batch, M, partsMat } from '../motor/gfx.js';
import { lampSpots } from '../motor/luces.js';
import { EDGES, edgePt, isWater, nearestEdge } from './madrid.js';
import { pzDentro } from './sol_plaza.js';
import { near } from '../motor/colisiones.js';
const PLAZAS = [[-178, -50.5, 42, 9], [-283, 45.5, 33, 21], [-412, -314.5, 33, 16.5], [344, 30, 26, 6], [344, 120, 28, 30], [-556, -158.5, 33, 13.5], [-505, -62.5, 7.5, 45], [287, -398.5, 21, 21]];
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
    if (isWater(x, z) || near(x, z).some(s => x > s.x0 - 1.2 && x < s.x1 + 1.2 && z > s.z0 - 1.2 && z < s.z1 + 1.2) || lampSpots.some(l => Math.hypot(l[0] - x, l[1] - z) < 13) || pzDentro(x, z)) return; const e = nearestEdge(x, z); if (!e.e.ped && e.d < e.e.hw + .6) return;
    const C = '#27312d', y0 = lampSpots.length; B.cyl(x, .12, z, .26, .3, .24, C, 8); B.cyl(x, .5, z, .13, .2, .6, C, 8); B.cyl(x, 2.5, z, .055, .085, 3.9, C, 7); B.cyl(x, 4.39, z, .13, .07, .1, C, 6); B.cyl(x, 4.84, z, .04, .24, .14, C, 6); lampSpots.push([x, z]);
  };
  for (const [x, z, w, d] of PLAZAS) if (x !== 344) for (let i = -w + 2; i <= w - 1; i += 15) for (let j = -d + 1; j <= d; j += Math.max(8, Math.min(15, d * 2 - 2))) poste(x + i, z + j);
  for (const e of EDGES) if (e.ped) for (let t = 8, k = 0; t < e.len - 5; t += 19, k++) { const p = edgePt(e, t, (k % 2 ? 1 : -1) * (e.hw - .6)); poste(p.x, p.z); }
  if (B.p.length) scene.add(B.chunks ? B.chunks(M(partsMat), false) : B.mesh(M(partsMat), false, false));
}

export { PLAZAS, farola, farolasPlaza };
