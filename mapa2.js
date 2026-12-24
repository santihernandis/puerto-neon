/* Zonas fuera de la ciudad: base militar (este), aeródromo con rampas (oeste) e isla (sur), desplazados al nuevo mapa */
'use strict';
const BX = 90, BZ = -132, AX = -342, AZ = -62;      // desplazamiento de la base y del aeródromo
const BASE = { x0: 522, x1: 794, z0: -96, z1: 194, gate: 60 };
const ISLAND = { x: 60, z: 430, r: 58 };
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

const PARKED2 = [['caza', 500, 262, Math.PI / 2, '#7d8791'], ['caza', 500, 240, Math.PI / 2, '#5d6a5a'], ['tanque', 470, 128, 0, '#5f6b45'], ['tanque', 486, 128, 0, '#5f6b45'], ['helimil', 645, 140, Math.PI, '#4f5b3c'], ['jeep', 452, 172, Math.PI / 2, '#5f6b45'], ['jeep', 452, 214, Math.PI / 2, '#5f6b45'], ['jeep', 600, 122, 0, '#5f6b45']].map(([t, x, z, a, c]) => [t, x + BX, z + BZ, a, c])
  .concat([['avioneta', -236, 110, 0, '#d9a63a'], ['avioneta', -236, 128, 0, '#c4473d'], ['heli', -222, 150, 0, '#e63946'], ['jeep', -170, 196, 0, '#b08a55'], ['moto', -176, 200, 0, '#e0562f']].map(([t, x, z, a, c]) => [t, x + AX, z + AZ, a, c]), [['lancha', 4, 392, Math.PI, '#e0b44a']]);
const GUARDS = [[440, 184], [440, 201], [470, 142], [492, 142], [540, 118], [600, 118], [520, 225], [640, 156], [660, 230], [570, 230]].map(([x, z]) => [x + BX, z + BZ]);
// envoltorio que desplaza lo que se construye
const shifted = (B, dx, dz) => ({
  floor: (a, b, c, d, ...r) => B.floor(a + dx, b + dx, c + dz, d + dz, ...r), box: (x, y, z, ...r) => B.box(x + dx, y, z + dz, ...r), cyl: (x, y, z, ...r) => B.cyl(x + dx, y, z + dz, ...r), ball: (x, y, z, ...r) => B.ball(x + dx, y, z + dz, ...r),
  add: (g, c, m) => B.add(g, c, m ? new THREE.Matrix4().makeTranslation(dx, 0, dz).multiply(m) : new THREE.Matrix4().makeTranslation(dx, 0, dz)), quad: (a, b, c, d, ...r) => B.quad(...[a, b, c, d].map(p => [p[0] + dx, p[1], p[2] + dz]), ...r),
});

// b: lotes de geometría de la ciudad; h: ayudas de construcción
function buildOutskirts(b, h) {
  const q = seeded(808);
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
  h.addSign('AERÓDROMO CASA DE CAMPO', '#ffd166', -190, 3, 120.65, 9); props.cyl(-205, 4, 150, .08, .06, 8, '#d5d8db', 6); { const g = new THREE.ConeGeometry(.6, 3, 8, 1, true); g.rotateZ(Math.PI / 2 + .15); g.translate(-203.4, 7.6, 150); leaves.add(g, '#e0562f'); }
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
  for (let z = 382; z < 404; z += .8) wood.box(16, .05, z, 4, .14, .74, '#8d6a4b');
  for (let k = 0; k < 14; k++) { const a = q() * 6.28, g = new THREE.IcosahedronGeometry(1 + q() * 1.6, 0); g.translate(ISLAND.x + Math.cos(a) * (ISLAND.r - 3), -.1, ISLAND.z + Math.sin(a) * (ISLAND.r - 3)); props.add(g, '#77736b'); }
}

/* ---------- modelos ---------- */
function tankParts() {
  if (partCache.tanque) return partCache.tanque;
  const p = new Batch(), d = new Batch(), l = new Batch(), gl = new Batch(), t = new Batch();
  p.add(sidePart(s => poly(s, [[-3.1, .95], [-3.2, 1.35], [-2.9, 1.75], [2, 1.75], [3.4, 1.2], [3, .7], [-2.6, .7]]), 2.3, .08, () => 1), '#fff');
  for (const s of [-1, 1]) {
    d.add(sidePart(g => { g.moveTo(-2.5, .02); g.lineTo(2.4, .02); g.quadraticCurveTo(3.5, .3, 3.4, .85); g.quadraticCurveTo(3.3, 1.2, 2.8, 1.2); g.lineTo(-2.9, 1.2); g.quadraticCurveTo(-3.5, 1.1, -3.4, .7); g.quadraticCurveTo(-3.2, .1, -2.5, .02); }, .75, .04, () => 1).translate(s * 1.5, 0, 0), '#26272a');
    for (let k = 0; k < 6; k++) d.cyl(s * 1.88, .48, -2.3 + k * .92, .4, .4, .12, '#54584e', 14, 'x'); p.box(s * 1.5, 1.28, 0, .85, .08, 6.2, '#fff'); l.box(s * 1, 1.35, 3.16, .22, .12, .06, '#fff4d8'); d.box(s * 1.5, 1.5, -1.9, .6, .35, 1.4, '#54584e');
  }
  t.add(sidePart(s => poly(s, [[-1.8, 0], [-1.9, .5], [-1.4, .82], [.7, .82], [1.5, .35], [1.4, 0]]), 2.3, .1, y => 1 - y * .18), '#fff'); t.cyl(0, .4, 3.2, .13, .1, 3.8, '#fff', 12, 'z'); t.cyl(0, .4, 5, .19, .19, .5, '#fff', 12, 'z'); t.cyl(.5, .95, -.5, .42, .4, .2, '#fff', 14);
  return partCache.tanque = { paint: p.geo(), glass: gl.box(0, 1.5, 2.42, .8, .12, .05, '#fff').geo(), parts: d.geo(), lights: l.geo(), wheels: [], turret: t.geo() };
}
function jetParts() {
  if (partCache.caza) return partCache.caza;
  const p = new Batch(), d = new Batch(), l = new Batch(), gl = new Batch(), wing = (pts, th, col) => { const s = new THREE.Shape(); poly(s, pts); const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }); g.rotateX(Math.PI / 2); return p.add(smooth(g, 20), col || '#fff'); };
  const f = new THREE.LatheGeometry([[0, 6.6], [.18, 6], [.5, 4.4], [.78, 2.2], [.92, -.5], [.95, -3], [.72, -5.2]].map(v => new THREE.Vector2(v[0], v[1])).reverse(), lowSeg(18)); f.rotateX(Math.PI / 2); f.scale(1.15, .85, 1); f.translate(0, 1.75, 0); p.add(f, '#fff');
  for (const s of [-1, 1]) {
    const w = [[s * .7, 1.8], [s * 4.9, -2.7], [s * 4.9, -3.6], [s * .7, -3.4]], t = [[s * .6, -3.6], [s * 2.5, -5.2], [s * 2.5, -5.9], [s * .6, -5.4]];
    for (const [a, y] of [[w, 1.75], [t, 1.8]]) { const at = p.p.length; wing(s > 0 ? a.slice().reverse() : a, .12); for (let i = at + 1; i < p.p.length; i += 3) p.p[i] += y; }
    p.add(sidePart(g => poly(g, [[-3.4, 0], [-5, 2.1], [-5.8, 2.1], [-5.4, 0]]), .12, .02, () => 1).rotateZ(-s * .3).translate(s * .8, 2, 0), '#fff');
    p.box(s * 1.05, 1.55, .6, .6, .75, 2.6, '#fff'); d.box(s * 1.05, 1.55, 1.92, .5, .62, .06, '#101113'); d.cyl(s * .42, 1.75, -5.3, .42, .36, .7, '#2b2d30', 14, 'z');
    for (const x of [2.6, 3.7]) { d.cyl(s * x, 1.45, -2.2, .11, .11, 2.2, '#dcdcd6', 8, 'z'); d.cyl(s * x, 1.45, -1, .11, .01, .4, '#b3392f', 8, 'z'); } d.cyl(s * 1.2, .35, -1.8, .34, .34, .22, '#17171a', 12, 'x'); d.cyl(s * 1.1, .85, -1.8, .06, .06, .9, '#9a9da0', 6); l.ball(s * 4.9, 1.72, -3.1, .1, .07, .2, s < 0 ? '#e01020' : '#18c060', 6);
  }
  d.cyl(0, .32, 3.2, .3, .3, .2, '#17171a', 12, 'x'); d.cyl(0, .85, 3.2, .06, .06, .9, '#9a9da0', 6); gl.ball(0, 2.35, 2.6, .5, .5, 1.5, '#fff', 14);
  const b = new Batch(); for (const s of [-1, 1]) { b.cyl(s * .42, 1.75, -6.5, .02, .3, 1.8, '#ff9a3c', 10, 'z'); b.cyl(s * .42, 1.75, -6.1, .02, .18, 1, '#fff0c0', 8, 'z'); }
  return partCache.caza = { paint: p.geo(), glass: gl.geo(), parts: d.geo(), lights: l.geo(), wheels: [], burner: b.geo() };
}
function propParts() {
  if (partCache.avioneta) return partCache.avioneta;
  const p = new Batch(), d = new Batch(), l = new Batch(), gl = new Batch();
  const f = new THREE.LatheGeometry([[.12, -4.2], [.35, -2.4], [.72, -.2], [.78, 1.4], [.62, 2.5], [.2, 2.8]].map(v => new THREE.Vector2(v[0], v[1])), lowSeg(14)); f.rotateX(Math.PI / 2); f.translate(0, 1.4, 0); p.add(f, '#fff');
  p.box(0, 2.45, .5, 10.5, .14, 1.6, '#fff'); p.box(0, 1.5, -3.8, 3.4, .1, .9, '#fff'); p.add(sidePart(s => poly(s, [[-3, 1.5], [-3.7, 2.9], [-4.4, 2.9], [-4.3, 1.5]]), .12, .02, () => 1), '#fff'); gl.box(0, 2.02, .75, 1.15, .75, 1.6, '#fff');
  for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(.05, .05, 2.5, 6); g.rotateZ(s * 1.05); g.translate(s * 1.75, 1.75, .5); d.add(g, '#d5d8db'); d.cyl(s * .95, .36, .9, .36, .36, .2, '#17171a', 12, 'x'); d.box(s * .75, .7, .9, .5, .08, .14, '#9a9da0'); l.ball(s * 5.25, 2.45, .5, .1, .08, .2, s < 0 ? '#e01020' : '#18c060', 6); } d.cyl(0, .22, -3.8, .18, .18, .12, '#17171a', 10, 'x'); d.cyl(0, 1.4, 2.9, .2, .05, .4, '#2b2d30', 10, 'z');
  return partCache.avioneta = { paint: p.geo(), glass: gl.geo(), parts: d.geo(), lights: l.geo(), wheels: [], prop: true };
}
function jeepParts() {
  if (partCache.jeep) return partCache.jeep;
  const p = new Batch(), d = new Batch(), l = new Batch(), gl = new Batch(), wz = 1.4;
  p.add(sidePart(s => { s.moveTo(-2.05, .55); s.lineTo(-1.95, .5); s.absarc(-1.4, .5, .56, Math.PI, 0, true); s.lineTo(.84, .5); s.absarc(1.4, .5, .56, Math.PI, 0, true); s.lineTo(2.1, .5); s.lineTo(2.1, 1.15); s.lineTo(.85, 1.25); s.lineTo(.75, 1.05); s.lineTo(-.9, 1.05); s.lineTo(-1, 1.3); s.lineTo(-2.05, 1.3); s.closePath(); }, 1.9, .06, () => 1), '#fff');
  d.box(0, .5, 0, 1.5, .2, 3.9, '#141416'); for (const x of [-.45, .45]) { d.box(x, 1.1, -.35, .6, .25, .6, '#3b3a34'); d.box(x, 1.45, -.65, .6, .6, .15, '#3b3a34'); } for (const s of [-1, 1]) { d.box(s * .85, 1.65, -1, .08, 1.1, .08, '#2b2c2a'); l.box(s * .65, .95, 2.17, .26, .22, .04, '#fff4d8'); l.box(s * .75, 1, -2.12, .18, .14, .04, '#e01020'); } d.box(0, 2.2, -1, 1.78, .08, .08, '#2b2c2a'); d.box(0, .9, 2.14, .8, .4, .05, '#1c1d1b'); d.cyl(0, 1.05, -2.25, .42, .42, .26, '#17171a', 14, 'z'); gl.box(0, 1.55, .78, 1.65, .55, .06, '#fff'); d.box(0, 1.85, .78, 1.75, .06, .08, '#2b2c2a');
  return partCache.jeep = { paint: p.geo(), glass: gl.geo(), parts: d.geo(), lights: l.geo(), wheels: [[-.86, wz], [.86, wz], [-.86, -wz], [.86, -wz]] };
}
