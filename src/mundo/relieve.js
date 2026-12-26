/* Relieve de la ciudad: reparte las cotas reales en una rejilla, da forma a la costa y moldea la geometría ya construida. */
import { clamp } from '../nucleo/utiles.js';
import { avisa } from '../nucleo/eventos.js';
import { COTAS, COTAS_SUELTAS, COTA_MAR, ESCALA_ALTURA, LLANOS } from '../contenido/relieve.js';
import { scene } from '../motor/escena.js';
import { REL, alturaDe, ponAltura } from '../motor/relieve.js';
import { compacta, compactaTodo, finCompacta } from '../motor/compacta.js';
import { corta } from './calzada.js';
import { city } from './world.js';
import { BRIDGES, LANDS, NODES, explanadas, inRect, isWater, landDist } from './madrid.js';
import { near, solids } from '../motor/colisiones.js';
const PASO = 18, RX = -1056, RZ = -570, RN = 111, RM = 57, R_ = { g: null, fijo: null };
const nodo = (i, j) => R_.g[clamp(j, 0, RM - 1) * RN + clamp(i, 0, RN - 1)];
// rejilla de triángulos: la misma forma que tiene el suelo dibujado, para que nada flote ni se hunda
function rejilla(x, z) {
  const u = (x - RX) / PASO, v = (z - RZ) / PASO, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, p = nodo(i, j), q = nodo(i + 1, j + 1);
  return a > b ? p + (nodo(i + 1, j) - p) * (a - b) + (q - p) * b : p + (nodo(i, j + 1) - p) * (b - a) + (q - p) * a;
}

/* ---------- alturas ---------- */
function calculaRejilla() {
  const n = RN * RM, meta = new Float32Array(n), g = R_.g = new Float32Array(n), fijo = new Uint8Array(n), grupo = new Int16Array(n).fill(-1), S = [];
  const escala = c => Math.max(0, (c - COTA_MAR) * ESCALA_ALTURA); for (const k in COTAS) S.push([NODES[k].x, NODES[k].z, escala(COTAS[k])]); for (const [x, z, c] of COTAS_SUELTAS) S.push([x, z, escala(c)]);
  for (let j = 0; j < RM; j++) for (let i = 0; i < RN; i++) {
    const x = RX + i * PASO, z = RZ + j * PASO, k = j * RN + i, l = LLANOS.find(q => x >= q.x0 && x <= q.x1 && z >= (q.z0 || -1e9)); if (l) { g[k] = meta[k] = l.h; fijo[k] = 1; continue; }
    let a = 0, b = 0; for (const s of S) { const w = 1 / Math.pow((s[0] - x) ** 2 + (s[1] - z) ** 2 + 60, 1.6); a += w * s[2]; b += w; } g[k] = meta[k] = a / b;
  }
  // las plazas y los monumentos son llanos: sus nodos comparten altura; si dos se tocan, forman una sola explanada
  const sets = []; for (const e of explanadas()) { const m = []; for (let j = 0; j < RM; j++) for (let i = 0; i < RN; i++) { const x = RX + i * PASO, z = RZ + j * PASO, dx = x - e.cx, dz = z - e.cz; if (Math.abs(dx * e.c + dz * e.s) < e.hw + PASO && Math.abs(-dx * e.s + dz * e.c) < e.hd + PASO && !fijo[j * RN + i]) m.push(j * RN + i); } let G = sets.length; sets.push([]); for (const k of m) if (grupo[k] >= 0 && grupo[k] !== G) { const o = grupo[k]; for (const q of sets[o]) { grupo[q] = G; sets[G].push(q); } sets[o] = []; } for (const k of m) if (grupo[k] !== G) { grupo[k] = G; sets[G].push(k); } }
  // suaviza hasta que nada quede en escalón, sin alejarse de las cotas
  const L = .07; for (let t = 0; t < 160; t++) {
    for (let j = 0; j < RM; j++) for (let i = 0; i < RN; i++) { const k = j * RN + i; if (fijo[k]) continue; g[k] = (nodo(i - 1, j) + nodo(i + 1, j) + nodo(i, j - 1) + nodo(i, j + 1) + L * meta[k]) / (4 + L); }
    for (const s of sets) if (s.length) { let a = 0; for (const k of s) a += g[k]; a /= s.length; for (const k of s) g[k] = a; }
  }
  for (let k = 0; k < n; k++) g[k] = Math.max(0, g[k]);
}

/* ---------- costa: acantilado, playa y escaleras ---------- */
const PLAYA = 1.1, CARRIL = 4.2;
// punto de la orilla más cercano: tierra, distancia, sitio y dirección hacia el mar
function bordeDe(x, z, o) {
  o = o || {}; let l = LANDS[0], d = 1e9; for (const q of LANDS) { const e = landDist(q, x, z); if (e < d) { d = e; l = q; } }
  const sx = x < l.x ? -1 : 1, sz = z < l.z ? -1 : 1, a = Math.abs(x - l.x) - l.hw + l.r, b = Math.abs(z - l.z) - l.hd + l.r; let nx = 0, nz = 0;
  if (a > 0 && b > 0) { const h = Math.hypot(a, b); nx = a / h * sx; nz = b / h * sz; } else if (a > b) nx = sx; else nz = sz;
  o.l = l; o.d = d; o.nx = nx; o.nz = nz; o.x = x - nx * d; o.z = z - nz * d; return o;
}
const anchoRoca = h => h < 1.6 ? .6 : clamp(h * .28, 1.4, 6), anchoPlaya = (x, z) => 10 + Math.sin(x * .061 + z * .034) * 1.6 + Math.sin(z * .083 - x * .027) * 1.4;
// escaleras talladas en la roca: lado de la ciudad, dónde arrancan y hacia dónde bajan
const BAJADAS = [{ n: 'norte', eje: 'x', x: -232, z: -547, s: 1, nx: 0, nz: -1 }, { n: 'este', eje: 'z', x: 517.25, z: -254.5, s: 1, nx: 1, nz: 0 }, { n: 'sureste', eje: 'z', x: 517.25, z: 228.5, s: -1, nx: 1, nz: 0 }, { n: 'oeste', eje: 'z', x: -688.75, z: -89.5, s: -1, nx: -1, nz: 0 }];
const CAIDA = .55;
function escalera(o) { for (const b of BAJADAS) { if (o.l !== LANDS[0] || b.nx * o.nx + b.nz * o.nz < .99) continue; const t = ((b.eje === 'x' ? o.x - b.x : o.z - b.z)) * b.s; if (t > -4 && t < b.L + 5) return { b, t }; } return null; }
const orT = {};
function costa(x, z) {
  const o = bordeDe(x, z, orT); if (o.d <= 0 || BRIDGES.some(b => inRect(b, x, z))) return rejilla(x, z);
  const d = o.d; if (d > 24) return 0; const h = rejilla(o.x, o.z), w = anchoRoca(h), base = Math.min(PLAYA, h), fin = w + anchoPlaya(o.x, o.z); if (d > fin) return 0;
  let y = d < w ? base + (h - base) * Math.pow(1 - d / w, 1.25) : base + (-.35 - base) * (d - w) / (fin - w);
  const e = escalera(o); if (e) { const n = e.t < 0 ? h : Math.max(PLAYA, e.b.h - e.t * CAIDA); if (d < CARRIL && d > .02) y = n; else if (e.t >= 0) y = Math.min(y, n); }
  return y;
}
// agua de verdad: más allá de la playa. isWater sigue siendo «fuera de la ciudad» para vecinos y tráfico
function enPlaya(x, z) { const o = bordeDe(x, z, orT); if (o.d <= 0 || o.d > 24) return false; return o.d < anchoRoca(rejilla(o.x, o.z)) + anchoPlaya(o.x, o.z); }

const enMar = (x, z) => isWater(x, z) && !enPlaya(x, z);

/* ---------- moldear lo construido ---------- */
let ultimo = null;
// la casa a la que pertenece un punto: sus plantas van a nivel y solo el bajo se adapta a la cuesta
function casaDe(x, z) {
  const d = s => { const r = s.r; if (r) { const dx = x - r.cx, dz = z - r.cz; return Math.max(Math.abs(dx * r.c + dz * r.s) - r.hw, Math.abs(-dx * r.s + dz * r.c) - r.hd); } return Math.max(s.x0 - x, x - s.x1, s.z0 - z, z - s.z1); };
  if (ultimo && d(ultimo) < 0) return ultimo; let m = null, c = 1; for (const s of near(x, z)) if (s.casa !== undefined) { const e = d(s); if (e < c) { c = e; m = s; } } return ultimo = m;
}
const BAJO = 4.3, SUBE = (y, h, s) => !s || y <= 0 ? h : y >= BAJO ? s.casa : h + (s.casa - h) * y / BAJO;
function trocea(tri) {
  let l = [tri]; const pasa = (f, paso) => { const r = []; for (const p of l) { let a = 1e9, b = -1e9; for (const v of p) { const t = f(v) / paso; a = Math.min(a, t); b = Math.max(b, t); } let resto = p; for (let k = Math.floor(a + 1e-5) + 1; k < b - 1e-5; k++) { const [x, y] = corta(resto, v => f(v) - k * paso); if (x.length > 2) r.push(x); resto = y; } if (resto.length > 2) r.push(resto); } l = r; };
  pasa(v => v[0] - RX, PASO); pasa(v => v[2] - RZ, PASO); pasa(v => (v[0] - RX) - (v[2] - RZ), PASO); return l;
}
// ¿es completamente llano este rectángulo? entonces no hace falta partir nada
function raso(x0, x1, z0, z1) { const a = Math.floor((x0 - RX) / PASO), b = Math.ceil((x1 - RX) / PASO), c = Math.floor((z0 - RZ) / PASO), d = Math.ceil((z1 - RZ) / PASO), h = nodo(a, c); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) if (Math.abs(nodo(i, j) - h) > 1e-4) return false; return true; }
function moldea(g) {
  g.computeBoundingBox(); const b = g.boundingBox; if (b.min.x > 1400) return; const grande = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) > 6;
  if (g.index && grande) { const s = g.toNonIndexed(); g.setIndex(null); for (const k in s.attributes) g.setAttribute(k, s.attributes[k]); }
  const P = g.attributes.position, p = P.array, N = g.attributes.normal, no = N && N.array;
  if (g.index || !g.attributes.normal || P.count % 3) { for (let i = 0; i < p.length; i += 3) p[i + 1] += alturaDe(p[i], p[i + 2]); P.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox(); return; }
  const claves = Object.keys(g.attributes), at = claves.map(k => g.attributes[k]), iP = claves.indexOf('position'), nuevos = [], quita = [], h = [0, 0, 0]; let igual = true;
  for (let t = 0; t < p.length; t += 9) {
    const xm = Math.min(p[t], p[t + 3], p[t + 6]), xM = Math.max(p[t], p[t + 3], p[t + 6]), zm = Math.min(p[t + 2], p[t + 5], p[t + 8]), zM = Math.max(p[t + 2], p[t + 5], p[t + 8]), yM = Math.max(p[t + 1], p[t + 4], p[t + 7]), lado = Math.max(xM - xm, zM - zm);
    for (let k = 0; k < 3; k++) h[k] = alturaDe(p[t + k * 3], p[t + k * 3 + 2]);
    const suelo = yM < .2, tol = suelo ? 3e-4 : .004;      // el suelo se parte siempre por los mismos sitios: si no, quedan rendijas
    if (lado > (suelo ? .4 : 2.2) && yM < 1.4) { let mal = lado > 16 && !raso(xm, xM, zm, zM);
      if (!mal) for (const [a, c] of [[0, 1], [1, 2], [2, 0]]) if (Math.abs(alturaDe((p[t + a * 3] + p[t + c * 3]) / 2, (p[t + a * 3 + 2] + p[t + c * 3 + 2]) / 2) - (h[a] + h[c]) / 2) > tol) mal = true;
      if (!mal && Math.abs(alturaDe((p[t] + p[t + 3] + p[t + 6]) / 3, (p[t + 2] + p[t + 5] + p[t + 8]) / 3) - (h[0] + h[1] + h[2]) / 3) > tol) mal = true;
      if (mal) { const tri = [0, 1, 2].map(k => at.flatMap((a, j) => j === iP ? [] : Array.from(a.array.slice((t / 3 + k) * a.itemSize, (t / 3 + k + 1) * a.itemSize)))).map((r, k) => [p[t + k * 3], p[t + k * 3 + 1], p[t + k * 3 + 2], ...r]); for (const q of trocea(tri)) for (let k = 1; k < q.length - 1; k++) nuevos.push(q[0], q[k], q[k + 1]); quita.push(t / 9); continue; } }
    const s = yM > 1 ? casaDe((p[t] + p[t + 3] + p[t + 6]) / 3, (p[t + 2] + p[t + 5] + p[t + 8]) / 3) : null, pared = s && Math.abs(no[t + 1]) < .5;
    for (let k = 0; k < 3; k++) { const y = p[t + k * 3 + 1], d = SUBE(y, h[k], s); if (d) igual = false; p[t + k * 3 + 1] = y + d - (pared && y <= .02 ? .3 : 0); }
    if (!s && no[t + 1] > .8) inclinaNormal(no, t, p);
  }
  if (nuevos.length) {      // se rehace cada lista: lo que no se ha partido, y detrás los trozos
    const fuera = new Uint8Array(p.length / 9); for (const k of quita) fuera[k] = 1; const nv = P.count - quita.length * 3 + nuevos.length;
    let o = 3; const des = at.map((a, j) => { if (j === iP) return 0; const r = o; o += a.itemSize; return r; });
    at.forEach((a, j) => { const n = a.itemSize, s = new a.array.constructor(nv * n); let w = 0; for (let k = 0; k < fuera.length; k++) if (!fuera[k]) { s.set(a.array.subarray(k * 3 * n, k * 3 * n + 3 * n), w); w += 3 * n; } const w0 = w; for (const v of nuevos) for (let q = 0; q < n; q++) s[w++] = v[des[j] + q]; if (j === iP) for (let i = w0; i < s.length; i += 3) s[i + 1] += alturaDe(s[i], s[i + 2]); g.setAttribute(claves[j], new THREE.BufferAttribute(s, n, a.normalized)); });
    const q = g.attributes.position.array, m = g.attributes.normal.array; for (let i = (nv - nuevos.length) * 3; i < q.length; i += 9) if (m[i + 1] > .8) inclinaNormal(m, i, q);
  } else if (!igual) P.needsUpdate = true;
  g.computeBoundingSphere(); g.computeBoundingBox();
}
function inclinaNormal(n, t, p) { for (let k = 0; k < 9; k += 3) { const x = p[t + k], z = p[t + k + 2], a = (rejilla(x + 6, z) - rejilla(x - 6, z)) / 12, b = (rejilla(x, z + 6) - rejilla(x, z - 6)) / 12, l = Math.hypot(a, 1, b); n[t + k] -= a / l; n[t + k + 2] -= b / l; } }

const m4 = new THREE.Matrix4();
function recorre(o, hechos) {
  if (o.userData.fijo === 'abs') return; const e = (o.matrixAutoUpdate && o.updateMatrix(), o.matrix.elements), quieta = m4.identity().elements.every((v, i) => Math.abs(v - e[i]) < 1e-6);
  if (!quieta) { const h = alturaDe(e[12], e[14]); if (h) { const s = casaDe(e[12], e[14]), d = SUBE(e[13], h, s); o.position.y += d; e[13] += d; } return; }
  if (o.geometry && !hechos.has(o.geometry)) { hechos.add(o.geometry); moldea(o.geometry); compacta(o.geometry); } for (const c of o.children) recorre(c, hechos);
}
function preparaRelieve() {
  REL.listo = false; calculaRejilla(); if (window.LLANO) R_.g.fill(0); ponAltura(costa);
  for (const b of BAJADAS) { b.h = rejilla(b.x, b.z); b.L = Math.max(0, (b.h - PLAYA) / CAIDA); }
}
function aplicaRelieve() {
  ultimo = null; for (const s of solids) if (s.big && s.h > 4) { const c = s.lote || { x: (s.x0 + s.x1) / 2, z: (s.z0 + s.z1) / 2 }; s.casa = rejilla(c.x, c.z); }
  const hechos = new Set(); if (!window.LLANO) recorre(city, hechos); city.userData.fijo = true; compactaTodo(city);
  for (const o of scene.children) if (!window.LLANO && o !== city && !o.isLight && !o.userData.fijo && !o.position.x && !o.position.z && o.matrixAutoUpdate && (o.isPoints || (o.geometry && !o.userData.torso))) { if (o.isInstancedMesh) { o.userData.fijo = true; continue; } o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.max(Math.abs(b.min.x), Math.abs(b.max.x), Math.abs(b.min.z), Math.abs(b.max.z)) > 12) { recorre(o, hechos); o.userData.fijo = true; } }
  // mapa de alturas para que la luz de las farolas sepa a qué altura del suelo está cada punto
  const d = new Uint8Array(RN * RM * 4); for (let j = 0; j < RM; j++) for (let i = 0; i < RN; i++) d[(j * RN + i) * 4] = Math.round(clamp(alturaDe(RX + i * PASO, RZ + j * PASO) / REL.MAX, 0, 1) * 255);
  const t = REL.mapa.value = new THREE.DataTexture(d, RN, RM, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; REL.caja.value.set(RX - PASO / 2, RZ - PASO / 2, 1 / (RN * PASO), 1 / (RM * PASO)); REL.listo = true; for (const o of scene.children) if (o.position.x > 1400) compactaTodo(o); finCompacta(); avisa('relieve');
}

export { BAJADAS, CAIDA, CARRIL, PLAYA, anchoPlaya, anchoRoca, aplicaRelieve, enMar, preparaRelieve, rejilla };
