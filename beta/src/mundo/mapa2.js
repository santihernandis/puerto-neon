/* Zonas fuera de la ciudad: base militar (este), aeródromo con rampas (oeste) e isla (sur), desplazados al nuevo mapa */
import { MUDA } from '../nucleo/plano.js';
import { gfx, lowSeg, seeded } from '../motor/gfx.js';
import { REACTORES, construyeAeropuerto } from './aeropuerto.js';
const BX = 90 + MUDA.base[0], BZ = -132 + MUDA.base[1], AX = -342 + MUDA.campo[0], AZ = -62 + MUDA.campo[1];      // desplazamiento de la base y del aeródromo
const BASE = { x0: 432 + BX, x1: 704 + BX, z0: 36 + BZ, z1: 326 + BZ, gate: 60.5 };
const ISLAND = { x: -82, z: 546, r: 58 };
// rampas de salto: centro, dirección, largo, ancho y altura
const RAMPS = [[-120, 250, 0, 16, 8, 4.2], [-150, 150, Math.PI, 16, 8, 4.2], [-215, 262, Math.PI / 2, 20, 9, 5.5], [-70, 90, -Math.PI / 2, 16, 8, 3.6], [-70, 160, Math.PI, 16, 8, 4]]
  .map(([x, z, a, len, w, h]) => ({ x: x + AX, z: z + AZ, a, len, w, h, s: Math.sin(a), c: Math.cos(a) }));
function rampH(x, z) {
  for (const r of RAMPS) {
    const dx = x - r.x, dz = z - r.z; if (Math.abs(dx) > 12 || Math.abs(dz) > 12) continue;
    const f = dx * r.s + dz * r.c, l = dx * r.c - dz * r.s;
    if (Math.abs(f) < r.len / 2 && Math.abs(l) < r.w / 2) return (f / r.len + .5) * r.h;
  }
  return 0;
}
function islandH(x, z) { const d = Math.hypot(x - ISLAND.x, z - ISLAND.z); return d > ISLAND.r + 8 ? -1.4 : d < 38 ? .9 : .9 - (d - 38) / (ISLAND.r + 8 - 38) * 2.3; }
const onIsland = (x, z) => Math.hypot(x - ISLAND.x, z - ISLAND.z) < ISLAND.r - 2;
const inBase = (x, z) => x > BASE.x0 && x < BASE.x1 && z > BASE.z0 && z < BASE.z1;

const PARKED2 = [['caza', 500, 262, Math.PI / 2, '#7d8791'], ['caza', 500, 240, Math.PI / 2, '#5d6a5a'], ['tanque', 470, 128, 0, '#5f6b45'], ['tanque', 486, 128, 0, '#5f6b45'], ['helimil', 645, 140, Math.PI, '#4f5b3c'], ['helicarga', 625, 172, Math.PI / 2, '#6d7358'], ['jeep', 452, 172, Math.PI / 2, '#5f6b45'], ['jeep', 452, 214, Math.PI / 2, '#5f6b45'], ['jeep', 600, 122, 0, '#5f6b45']].map(([t, x, z, a, c]) => [t, x + BX, z + BZ, a, c])
  .concat([['heli', -222, 150, 0, '#e63946'], ['jeep', -170, 196, 0, '#b08a55'], ['moto', -176, 200, 0, '#e0562f']].map(([t, x, z, a, c]) => [t, x + AX, z + AZ, a, c]), [['lancha', -138, 508, Math.PI, '#e0b44a']]);
PARKED2.push(...REACTORES);
const GUARDS = [[440, 184], [440, 201], [470, 142], [492, 142], [540, 118], [600, 118], [520, 225], [640, 156], [660, 230], [570, 230]].map(([x, z]) => [x + BX, z + BZ]);
// envoltorio que desplaza lo que se construye
const shifted = (B, dx, dz) => ({
  floor: (a, b, c, d, ...r) => B.floor(a + dx, b + dx, c + dz, d + dz, ...r), box: (x, y, z, ...r) => B.box(x + dx, y, z + dz, ...r), cyl: (x, y, z, ...r) => B.cyl(x + dx, y, z + dz, ...r), ball: (x, y, z, ...r) => B.ball(x + dx, y, z + dz, ...r),
  add: (g, c, m) => B.add(g, c, m ? new THREE.Matrix4().makeTranslation(dx, 0, dz).multiply(m) : new THREE.Matrix4().makeTranslation(dx, 0, dz)), quad: (a, b, c, d, ...r) => B.quad(...[a, b, c, d].map(p => [p[0] + dx, p[1], p[2] + dz]), ...r),
});

// b: lotes de geometría de la ciudad; h: ayudas de construcción
function buildOutskirts(b, h) {
  const q = seeded(808);
  construyeAeropuerto(b, h);
  zoneBase(b, h, BX, BZ, q); zoneField(b, h, AX, AZ, q); zoneIsland(b, h, q);
}
function zoneBase(b0, h0, dx, dz, q) {
  const b = {}; for (const k in b0) b[k] = shifted(b0[k], dx, dz);
  const h = { addSign: (t, c, x, y, z, ...r) => h0.addSign(t, c, x + dx, y, z + dz, ...r), addSolid: (a, c, d, e, y) => h0.addSolid(a + dx, c + dx, d + dz, e + dz, y) };
  const BASE = { x0: 432, x1: 704, z0: 36, z1: 326 }, { asphalt, marks, props, leaves } = b;
  const slab = (x, y, z, w, hh, d, c, solid) => { props.box(x, y + hh / 2, z, w, hh, d, c); if (solid) h.addSolid(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y + hh); };
  /* ---- base militar "Fuerte Manzanares" ---- */
  asphalt.floor(BASE.x0, BASE.x1, BASE.z0 + 2, BASE.z1 - 2, .01, 18, '#c9c8c0');
  const wall = (x0, x1, z0, z1) => { const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; props.box(cx, 1.3, cz, Math.max(w, .5), 2.6, Math.max(d, .5), '#8f9186'); props.box(cx, 2.75, cz, Math.max(w, .8), .3, Math.max(d, .8), '#6d7066'); for (let k = 0; k <= Math.max(w, d); k += 5) props.box(w > d ? x0 + k : cx, 3.3, w > d ? cz : z0 + k, .1, .9, .1, '#4b4d49'); for (const y of [3.15, 3.45, 3.7]) props.box(cx, y, cz, Math.max(w, .05), .03, Math.max(d, .05), '#7a7d78'); h.addSolid(cx - Math.max(w, 1) / 2, cx + Math.max(w, 1) / 2, cz - Math.max(d, 1) / 2, cz + Math.max(d, 1) / 2, 3.6); };
  wall(BASE.x0, BASE.x1, BASE.z0, BASE.z0); wall(BASE.x0, BASE.x1, BASE.z1, BASE.z1); wall(BASE.x1, BASE.x1, BASE.z0, BASE.z1); wall(BASE.x0, BASE.x0, BASE.z0, 182); wall(BASE.x0, BASE.x0, 202, BASE.z1);
  slab(436, 0, 179, 4, 3.2, 4, '#d8d4c4', true); slab(436, 3.2, 179, 5, .3, 5, '#5f6b45'); for (let k = 0; k < 6; k++) props.box(434, 1.15, 183 + k * 1.1, .14, .14, 1.1, k % 2 ? '#e8e6df' : '#b3392f');
  h.addSign('BASE FUERTE MANZANARES · PROHIBIDO EL PASO', '#ff5964', BASE.x0 - .6, 4.6, 174, 14, -Math.PI / 2);
  // hangares abiertos hacia el sur
  for (const [x, c] of [[480, '#7b8470'], [540, '#8a8f86'], [600, '#7b8470']]) {
    slab(x - 19, 0, 82, 1, 11, 40, c, true); slab(x + 19, 0, 82, 1, 11, 40, c, true); slab(x, 0, 62.5, 38, 11, 1, c, true);
    const g = new THREE.CylinderGeometry(21, 21, 41, lowSeg(20), 1, true, Math.PI * .64, Math.PI * .72); g.rotateX(Math.PI / 2); g.scale(1, .55, 1); const m = new THREE.Matrix4().makeTranslation(x, 5.4, 82); leaves.add(g, '#aeb3aa', m);
    props.box(x, 10.6, 102, 38, .8, .6, '#d9a63a'); marks.floor(x - .3, x + .3, 104, 128, .03, 1, '#e3b83a');
  }
  // barracones, depósito de combustible y torre de control
  for (const z of [56, 76, 96]) { slab(664, 0, z, 44, 4.2, 11, '#c2bba4', true); slab(664, 4.2, z, 46, .5, 13, '#5f6b45'); for (let k = -18; k <= 18; k += 6) { props.box(664 + k, 2.4, z + 5.52, 2.4, 1.4, .08, '#26323a'); props.box(664 + k, 2.4, z - 5.52, 2.4, 1.4, .08, '#26323a'); } }
  for (const x of [668, 682]) { props.cyl(x, 4, 170, 5, 5, 8, '#dcdad0', 20); props.cyl(x, 8.2, 170, 5.1, 3, .6, '#b9b6aa', 20); h.addSolid(x - 5, x + 5, 165, 175, 8.6); }
  slab(560, 0, 200, 9, 16, 9, '#d8d4c4', true); slab(560, 16, 200, 14, .6, 14, '#8f9186'); props.box(560, 18.2, 200, 11.5, 3.4, 11.5, '#25353f'); slab(560, 20, 200, 13.5, .7, 13.5, '#b3392f'); props.cyl(560, 24, 200, .1, .05, 7, '#8b8b8b', 6);
  marks.floor(632, 658, 139.7, 140.3, .03, 1, '#e6e4dd'); marks.floor(644.7, 645.3, 127, 153, .03, 1, '#e6e4dd');
  // sacos terreros y cajas
  for (const [x, z] of [[446, 180], [446, 205], [510, 150], [620, 150]]) for (let k = 0; k < 7; k++) props.ball(x + (k % 4) * .9, k > 3 ? .75 : .28, z, .55, .28, .4, '#a8966c', 6);
  for (let k = 0; k < 16; k++) slab(520 + (k % 8) * 4.4, 0, 146 + (k >> 3) * 4, 2.4, 1.6 + (k % 3) * .7, 2.4, ['#5f6b45', '#6e5d3f'][k % 2], true);
  // pista de despegue
  asphalt.floor(442, 696, 288, 316, .02, 14, '#8c8c90'); for (let x = 462; x < 680; x += 14) marks.floor(x, x + 8, 301.6, 302.4, .04, 1, '#e6e4dd'); for (let k = 0; k < 8; k++) { marks.floor(446, 456, 290.5 + k * 3.1, 292 + k * 3.1, .04, 1, '#e6e4dd'); marks.floor(684, 694, 290.5 + k * 3.1, 292 + k * 3.1, .04, 1, '#e6e4dd'); }
  for (let x = 445; x < 696; x += 12) for (const z of [287, 317]) props.box(x, .12, z, .3, .24, .3, '#ffd98a');

}
function zoneField(b0, h0, dx, dz, q) {
  const b = {}; for (const k in b0) b[k] = shifted(b0[k], dx, dz);
  const h = { addSign: (t, c, x, y, z, ...r) => h0.addSign(t, c, x + dx, y, z + dz, ...r), addSolid: (a, c, d, e, y) => h0.addSolid(a + dx, c + dx, d + dz, e + dz, y) }, { asphalt, marks, props, leaves } = b;
  const slab = (x, y, z, w, hh, d, c, solid) => { props.box(x, y + hh / 2, z, w, hh, d, c); if (solid) h.addSolid(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y + hh); };
  /* ---- aeródromo de la Casa de Campo ---- */
  asphalt.floor(-300, -60, 176, 208, .005, 14, '#b9b6ac'); for (let x = -290; x < -70; x += 14) marks.floor(x, x + 8, 191.6, 192.4, .03, 1, '#e6e4dd');
  asphalt.floor(-262, -205, 96, 176, .006, 14, '#c4c0b4');
  slab(-262, 0, 118, 1, 7, 34, '#b7593f', true); slab(-245, 0, 100.5, 34, 7, 1, '#b7593f', true); slab(-245, 0, 135.5, 34, 7, 1, '#b7593f', true); slab(-245, 7, 118, 36, .5, 37, '#d8d4c4');
  slab(-190, 0, 116, 12, 4, 9, '#e6dcc4', true); slab(-190, 4, 116, 14, .4, 11, '#3f8f94'); slab(-190, 4.4, 116, 5, 3, 5, '#2b3b44');
  h.addSign('CAMPO DE ACROBACIAS', '#ffd166', -190, 3, 120.65, 9); props.cyl(-205, 4, 150, .08, .06, 8, '#d5d8db', 6); { const g = new THREE.ConeGeometry(.6, 3, 8, 1, true); g.rotateZ(Math.PI / 2 + .15); g.translate(-203.4, 7.6, 150); leaves.add(g, '#e0562f'); }
  // rampas
  for (const r of RAMPS) {
    const P = (f, l, y) => [r.x + r.s * f + r.c * l, y, r.z + r.c * f - r.s * l], L = r.len / 2, W = r.w / 2, uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
    b0.leaves.quad(P(-L, W, .03), P(-L, -W, .03), P(L, -W, r.h), P(L, W, r.h), uv, '#c98a3a', [.8, .8, 1.1, 1.1]);
    b0.leaves.quad(P(L, W, 0), P(L, -W, 0), P(L, -W, r.h), P(L, W, r.h), uv, '#7a5a34'); for (const s of [-W, W]) b0.leaves.quad(P(-L, s, 0), P(L, s, 0), P(L, s, r.h), P(-L, s, .03), uv, '#8d6a40');
    for (let k = -2; k <= 2; k++) b0.leaves.quad(P(L - 3, k * 1.5 + .5, r.h * (1 - 3 / r.len) + .04), P(L - 3, k * 1.5, r.h * (1 - 3 / r.len) + .04), P(L - 1, k * 1.5, r.h * (1 - 1 / r.len) + .04), P(L - 1, k * 1.5 + .5, r.h * (1 - 1 / r.len) + .04), uv, '#f1ece0');
  }
  // granja y silos
  slab(-120, 0, 60, 20, 6, 13, '#a5473a', true); { const g = new THREE.CylinderGeometry(8.4, 8.4, 21, 3, 1); g.rotateZ(Math.PI / 2); g.scale(1, .55, 1); g.rotateY(0); leaves.add(g, '#6b4a3a', new THREE.Matrix4().makeTranslation(-120, 8.2, 60)); }
  for (const x of [-100, -92]) { props.cyl(x, 5, 58, 3, 3, 10, '#cfd3d4', 14); props.ball(x, 10, 58, 3, 2, 3, '#b3b8ba', 14); h.addSolid(x - 3, x + 3, 55, 61, 11); }
  for (let k = 0; k < 14; k++) { const x = -150 + q() * 90, z = 20 + q() * 26; props.cyl(x, .7, z, .8, .8, 1.3, '#cda94c', 12, 'x'); }
  for (let k = 0; k < 26; k++) { const x = -288 + q() * 210, z = q() < .6 ? 24 + q() * 60 : 216 + q() * 34; if ((x < -200 && x > -270 && z > 80 && z < 180) || RAMPS.some(r => Math.hypot(r.x - x - dx, r.z - z - dz) < 24) || (x > -136 && x < -84 && z < 72)) continue; h0.tree(x + dx, z + dz, false); }
  for (let z = 24; z < 160; z += 6) props.box(-58, .7, z, .15, 1.4, .15, '#7a5a40'); props.box(-58, 1.1, 92, .08, .14, 136, '#8d6a48'); props.box(-58, .6, 92, .08, .14, 136, '#8d6a48');

}
function zoneIsland(b, h, q) {
  const { grass, sand, props, leaves, wood } = b, X = ISLAND.x, Z = ISLAND.z;
  const slab = (x, y, z, w, hh, d, c, solid) => { props.box(x, y + hh / 2, z, w, hh, d, c); if (solid) h.addSolid(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y + hh); };
  /* ---- isla ---- */
  const N2 = gfx.low ? 20 : 36, ring = [.5, 24, 38, 50, ISLAND.r, ISLAND.r + 8];
  for (let i = 0; i < N2; i++) for (let k = 0; k < 5; k++) {
    const a = i / N2 * 6.2832, e = (i + 1) / N2 * 6.2832, P = (t, d) => { const x = ISLAND.x + Math.cos(t) * d, z = ISLAND.z + Math.sin(t) * d; return [x, islandH(x, z), z]; }, v = [P(a, ring[k]), P(e, ring[k]), P(e, ring[k + 1]), P(a, ring[k + 1])];
    (k < 2 ? grass : sand).quad(v[0], v[1], v[2], v[3], v.map(p => [p[0] / 14, p[2] / 14]), '#ffffff');
  }
  for (let k = 0; k < 20; k++) { const a = q() * 6.28, d = 14 + q() * 32, x = ISLAND.x + Math.cos(a) * d, z = ISLAND.z + Math.sin(a) * d; if (Math.hypot(x - X, z - Z + 14) > 11 && Math.hypot(x - X, z - Z + 50) > 9) h.tree(x, z, k % 4 !== 0); }
  slab(X, .9, Z - 14, 9, 3, 6, '#8d6a48', true); { const g = new THREE.ConeGeometry(8, 3, 4); g.rotateY(Math.PI / 4); g.scale(1, 1, .75); leaves.add(g, '#c2a25a', new THREE.Matrix4().makeTranslation(X, 5.3, Z - 14)); } props.box(X, 2.1, Z - 10.94, 1.4, 2.4, .1, '#3a2a1c');
  for (let z = 498; z < 520; z += .8) wood.box(-126, .05, z, 4, .14, .74, '#8d6a4b');
  for (let k = 0; k < 14; k++) { const a = q() * 6.28, g = new THREE.IcosahedronGeometry(1 + q() * 1.6, 0); g.translate(ISLAND.x + Math.cos(a) * (ISLAND.r - 3), -.1, ISLAND.z + Math.sin(a) * (ISLAND.r - 3)); props.add(g, '#77736b'); }
}

export { BASE, GUARDS, ISLAND, PARKED2, RAMPS, buildOutskirts, inBase, islandH, onIsland, rampH };
