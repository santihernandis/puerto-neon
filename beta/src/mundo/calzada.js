/* Calles con volumen: la calzada va hundida, y alrededor hay rígola, bordillo, aceras por piezas y vados.
   Todo sale de unos pocos polígonos convexos que se restan unos a otros, así que nunca hay dos suelos en el mismo sitio. */
import { escucha } from '../nucleo/eventos.js';
import { escalonDe } from '../motor/relieve.js';
import { Batch, M, gfx, std } from '../motor/gfx.js';
import { PIEZAS, matCalco, matSuelo } from '../motor/pavimentos.js';
import { zonaDe } from './fachadas.js';
import { city } from './world.js';
import { EDGES, LAKE, LANDS, NODES, edgePt, landDist } from './madrid.js';
import { solids } from '../motor/colisiones.js';
const HONDO = .15, VIAS = [], PISADO = [], VADOS = [], HOYOS = [];
/* ---------- polígonos: cada vértice es [x, y, z, …lo que lleve] ---------- */
function corta(pol, f) {      // parte un polígono por la línea f = 0
  const A = [], B = []; for (let i = 0; i < pol.length; i++) { const p = pol[i], q = pol[(i + 1) % pol.length], a = f(p), b = f(q); if (a <= 1e-6) A.push(p); if (a >= -1e-6) B.push(p); if (a * b < 0 && Math.abs(a) > 1e-6 && Math.abs(b) > 1e-6) { const t = a / (a - b), m = p.map((v, k) => v + (q[k] - v) * t); A.push(m); B.push(m); } } return [A, B];
}
const area = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; } return a / 2; };
function convexo(p, o) { if (area(p) < 0) p = p.slice().reverse(); const xs = p.map(v => v[0]), zs = p.map(v => v[1]); return Object.assign({ p, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), l: p.map((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; return [nx, nz, nx * a[0] + nz * a[1]]; }) }, o); }
const fueraDe = (V, x, z) => { let m = -1e9; for (const l of V.l) m = Math.max(m, l[0] * x + l[1] * z - l[2]); return m; };      // distancia al borde: negativa dentro
function resta(pol, V) {
  // si tiene muchos lados, primero su caja: así los cortes largos son cuatro y no treinta
  let resto = pol; const r = [], L = V.l.length > 6 ? [[1, 0, V.x1], [-1, 0, -V.x0], [0, 1, V.z1], [0, -1, -V.z0], ...V.l] : V.l; for (const l of L) { const [d, f] = corta(resto, v => l[0] * v[0] + l[1] * v[2] - l[2]); if (f.length > 2) r.push(f); if (d.length < 3) return r; resto = d; } return r;
}
const caja = p => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const v of p) { a = Math.min(a, v[0]); b = Math.max(b, v[0]); c = Math.min(c, v[2]); d = Math.max(d, v[2]); } return [a, b, c, d]; };
function restaTodo(pols, Vs) {
  for (const V of Vs) { let toca = false; const r = []; for (const p of pols) { const b = caja(p); if (b[0] >= V.x1 || b[1] <= V.x0 || b[2] >= V.z1 || b[3] <= V.z0) { r.push(p); continue; } toca = true; r.push(...resta(p, V)); } if (toca) pols = r; if (!pols.length) break; }
  return pols.filter(p => Math.abs(area(p.map(v => [v[0], v[2]]))) > .002);
}
// quita de una tanda lo que cae dentro de unos polígonos; cambia(v) puede rehacer cada vértice
function recortaTanda(b, Vs, vale) {
  const n = b.p.length / 9, o = new Batch(), mete = p => { for (let k = 1; k < p.length - 1; k++) for (const v of [p[0], p[k], p[k + 1]]) { o.p.push(v[0], v[1], v[2]); o.n.push(v[3], v[4], v[5]); o.c.push(v[6], v[7], v[8]); o.u.push(v[9], v[10]); } };
  for (let t = 0; t < n; t++) { const v = [0, 1, 2].map(k => { const i = t * 3 + k; return [b.p[i * 3], b.p[i * 3 + 1], b.p[i * 3 + 2], b.n[i * 3], b.n[i * 3 + 1], b.n[i * 3 + 2], b.c[i * 3], b.c[i * 3 + 1], b.c[i * 3 + 2], b.u[i * 2], b.u[i * 2 + 1]]; }); if (v[0][4] < .9 || !vale(v)) { mete(v); continue; } for (const p of restaTodo([v], Vs)) mete(p); }
  b.p = o.p; b.n = o.n; b.c = o.c; b.u = o.u;
}

/* ---------- trazado ---------- */
const tramo = (e, t0, t1, o0, o1, o) => convexo([[t0, o0], [t1, o0], [t1, o1], [t0, o1]].map(([t, s]) => { const p = edgePt(e, t, s); return [p.x, p.z]; }), o);
const cruces = e => { const a = e.a.cl + 3, z = e.len - e.b.cl - 3; return [a - 3.4, z + .4].filter(t => t > 4 && t < e.len - 6); };
// dónde empieza y acaba la rampa de los accesos a los puentes, que no tienen bordillo
const accesoDe = e => [8, e.len - (e.a === NODES.SFR ? 82 : 66)];
function trazaVias() {
  PISADO.length = VIAS.length = VADOS.length = HOYOS.length = 0;
  for (const e of EDGES) {
    if (e.ped) continue; if (e.quiet) { const s = accesoDe(e)[0]; VIAS.push(tramo(e, s, s + 14, -6, 6, { hondo: (x, z) => 1 - Math.min(1, Math.max(0, ((x - e.a.x) * e.dx + (z - e.a.z) * e.dz - s - 2) / 12)) })); continue; }
    VIAS.push(tramo(e, e.a.rb ? e.a.rb - 1 : -e.hw * .5, e.len - (e.b.rb ? e.b.rb - 1 : -e.hw * .5), -e.hw, e.hw, { e }));
  }
  for (const n of Object.values(NODES)) {
    const w = Math.max(...n.adj.filter(e => !e.ped).map(e => e.hw), 0), P = (R, i, k) => [n.x + Math.cos(i / k * 6.2832) * R, n.z + Math.sin(i / k * 6.2832) * R];
    if (n.rb) PISADO.push(convexo(Array.from({ length: 30 }, (_, i) => P(n.rb, i, 30)))); if (n.rb) for (let i = 0; i < 30; i++) VIAS.push(convexo([P(n.rb * .4 + .4, i, 30), P(n.rb, i, 30), P(n.rb, i + 1, 30), P(n.rb * .4 + .4, i + 1, 30)], { rb: 1 }));
    else if (w && n.id !== 'WBR' && n.id !== 'EBR') VIAS.push(convexo(Array.from({ length: 16 }, (_, i) => P(w * 1.12, i, 16))));
  }
  for (const V of VIAS) if (!V.rb) PISADO.push(V);      // lo que se quita de las aceras; la isleta de las glorietas la cubre su césped
  for (const e of EDGES) if (!e.ped && !e.quiet) for (const t of cruces(e)) for (const s of [-1, 1]) {
    const p = (a, o) => { const q = edgePt(e, a, s * (e.hw + o)); return [q.x, q.z]; }; if ([[t - 1, .1], [t + 4, .1], [t, 1.4], [t + 3, 1.4]].some(([a, o]) => { const q = p(a, o); return VIAS.some(V => fueraDe(V, q[0], q[1]) < .02); })) continue;
    VADOS.push(convexo([p(t - 1, 0), p(t + 4, 0), p(t + 3, 1.5), p(t, 1.5)], { e, t, s }));
  }
}
// ¿hay otra calle en este punto, además de la suya?
const enOtra = (e, x, z) => VIAS.some(V => V.e !== e && x > V.x0 && x < V.x1 && z > V.z0 && z < V.z1 && fueraDe(V, x, z) < 0);
const enVia = (x, z, m) => VIAS.some(V => x > V.x0 - 1 && x < V.x1 + 1 && z > V.z0 - 1 && z < V.z1 + 1 && fueraDe(V, x, z) < (m || 0));
// cuánto baja un vado en un punto: del todo junto a la calzada, nada en su fondo y sus lados
const bajaVado = (V, x, z) => { const X = x - V.e.a.x, Z = z - V.e.a.z, t = X * V.e.dx + Z * V.e.dz - V.t, o = Math.abs(X * V.e.dz - Z * V.e.dx) - V.e.hw; return Math.max(0, Math.min(1, 1 - Math.max(o, 0) / 1.5, 1 + t - Math.max(o, 0) / 1.5, 4 - t - Math.max(o, 0) / 1.5)) * (HONDO - .035); };
/* lo mismo en una rejilla de medio metro, para que quien se mueve suba y baje el bordillo */
const EJ = { x0: -700, z0: -556, nx: 2450, nz: 1940, g: null }, PASO_E = .5;
function rejillaCalzada() {
  const g = EJ.g = new Uint8Array(EJ.nx * EJ.nz), pinta = (V, f) => { for (let j = Math.max(0, Math.floor((V.z0 - EJ.z0) / PASO_E)); j <= Math.min(EJ.nz - 1, Math.ceil((V.z1 - EJ.z0) / PASO_E)); j++) for (let i = Math.max(0, Math.floor((V.x0 - EJ.x0) / PASO_E)); i <= Math.min(EJ.nx - 1, Math.ceil((V.x1 - EJ.x0) / PASO_E)); i++) { const x = EJ.x0 + i * PASO_E, z = EJ.z0 + j * PASO_E; if (fueraDe(V, x, z) <= 0) { const k = j * EJ.nx + i; g[k] = Math.max(g[k], f(x, z) * 1000); } } };
  for (const V of VIAS) pinta(V, (x, z) => (HONDO - .025) * (V.hondo ? V.hondo(x, z) : 1)); for (const V of VADOS) pinta(V, (x, z) => bajaVado(V, x, z));
  // la mediana queda a la altura de la acera
  for (const e of EDGES) if (e.med) { const a = e.a.cl + 3, z = e.len - e.b.cl - 3; for (let t = a; t < z; t += PASO_E / 2) for (let o = -e.med + .3; o < e.med - .2; o += PASO_E / 2) { const p = edgePt(e, t, o); g[Math.round((p.z - EJ.z0) / PASO_E) * EJ.nx + Math.round((p.x - EJ.x0) / PASO_E)] = 0; } }
}
function hundido(x, z) {
  const u = (x - EJ.x0) / PASO_E, v = (z - EJ.z0) / PASO_E, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= EJ.nx - 1 || j >= EJ.nz - 1) return 0;
  const k = j * EJ.nx + i, g = EJ.g, a = g[k], b = g[k + 1], c = g[k + EJ.nx], d = g[k + EJ.nx + 1]; if (!(a | b | c | d)) return 0; const s = u - i, t = v - j; return ((a + (b - a) * s) * (1 - t) + (c + (d - c) * s) * t) / 1000;
}
const hondoVia = (x, z) => { let m = 0; for (const V of VIAS) if (x > V.x0 - .1 && x < V.x1 + .1 && z > V.z0 - .1 && z < V.z1 + .1 && fueraDe(V, x, z) < .02) m = Math.max(m, V.hondo ? V.hondo(x, z) : 1); return m * HONDO; };
// baja a la calzada los triángulos pintados sobre ella
function hunde(b) { const p = b.p; for (let i = 0; i < p.length; i += 9) { if (Math.max(p[i + 1], p[i + 4], p[i + 7]) > .3 || !enVia((p[i] + p[i + 3] + p[i + 6]) / 3, (p[i + 2] + p[i + 5] + p[i + 8]) / 3)) continue; for (let k = 0; k < 9; k += 3) p[i + k + 1] -= hondoVia(p[i + k], p[i + k + 2]); } }

/* ---------- bordillo y rígola ---------- */
function bordillos(b) {
  const fino = gfx.quality !== 'alta';      // con menos caras
  const segs = []; for (const V of VIAS) V.p.forEach((a, i) => {      // del contorno de cada tramo queda solo lo que no pisa otro
    const c = V.p[(i + 1) % V.p.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]), ux = (c[0] - a[0]) / L, uz = (c[1] - a[1]) / L; let libre = [[0, L]];
    for (const W of VIAS) { if (W === V || W.x1 < Math.min(a[0], c[0]) - .1 || W.x0 > Math.max(a[0], c[0]) + .1 || W.z1 < Math.min(a[1], c[1]) - .1 || W.z0 > Math.max(a[1], c[1]) + .1) continue; let s = 0, f = L; for (const l of W.l) { const d0 = l[0] * a[0] + l[1] * a[1] - l[2] - .01, k = l[0] * ux + l[1] * uz; if (Math.abs(k) < 1e-7) { if (d0 > 0) f = -1; } else if (k > 0) f = Math.min(f, -d0 / k); else s = Math.max(s, -d0 / k); } if (s < f) libre = libre.flatMap(([p, q]) => [[p, Math.min(q, s)], [Math.max(p, f), q]].filter(([m, n]) => n - m > .02)); }
    const n = V.l[i]; for (const [s, f] of libre) { const cortes = [s, f]; for (const W of VADOS) if (W.e === V.e) for (const t of [W.t - 1, W.t, W.t + 3, W.t + 4]) { const q = edgePt(W.e, t, W.s * W.e.hw), d = (q.x - a[0]) * ux + (q.z - a[1]) * uz; if (Math.hypot(q.x - a[0] - ux * d, q.z - a[1] - uz * d) < .1 && d > s + .05 && d < f - .05) cortes.push(d); } cortes.sort((x, y) => x - y); for (let k = 1; k < cortes.length; k++) segs.push({ a: [a[0] + ux * cortes[k - 1], a[1] + uz * cortes[k - 1]], b: [a[0] + ux * cortes[k], a[1] + uz * cortes[k]], nx: n[0], nz: n[1], s: cortes[k - 1], L: cortes[k] - cortes[k - 1], ux, uz }); }
  });
  // en las esquinas, las dos piezas comparten inglete
  const nudo = {}, clave = p => Math.round(p[0] * 20) + ',' + Math.round(p[1] * 20); for (const g of segs) for (const p of [g.a, g.b]) (nudo[clave(p)] || (nudo[clave(p)] = [])).push(g);
  const lado = (g, p) => { const l = nudo[clave(p)]; if (l.length !== 2) return [g.nx, g.nz]; const o = l[0] === g ? l[1] : l[0], x = g.nx + o.nx, z = g.nz + o.nz, d = x * g.nx + z * g.nz; return d < .5 ? [g.nx, g.nz] : [x / d, z / d]; };
  const perfil = (g, p) => { const [nx, nz] = lado(g, p), H = hondoVia(p[0] - g.nx * .05, p[1] - g.nz * .05); let v = 0; for (const V of VADOS) if (p[0] > V.x0 - .1 && p[0] < V.x1 + .1 && p[1] > V.z0 - .1 && p[1] < V.z1 + .1 && fueraDe(V, p[0], p[1]) < .03) v = Math.max(v, bajaVado(V, p[0], p[1])); const q = (d, y) => [p[0] + nx * d, y, p[1] + nz * d], top = Math.max(.018 - v, -H + .03); return { H, v: gfx.flat ? [q(0, -H + .02), q(.03, top), q(.24, top + .002)] : fino ? [q(-.3, -H + .047), q(0, -H + .043), q(.03, top), q(.24, top + .002)] : [q(-.3, -H + .047), q(0, -H + .043), q(.015, top - .025), q(.04, top), q(.24, top + .002)] }; };
  const V = gfx.flat ? [.3, .45, .66] : fino ? [0, .3, .45, .66] : [0, .3, .42, .47, .67];
  for (const g of segs) { const A = perfil(g, g.a), B2 = perfil(g, g.b); if (A.H < .02 && B2.H < .02) continue; const u0 = g.s / 2, u1 = (g.s + g.L) / 2; for (let k = 0; k < V.length - 1; k++) { const c = k || gfx.flat ? '#ffffff' : '#c3c0ba', uv = [[u0, V[k]], [u0, V[k + 1]], [u1, V[k + 1]], [u1, V[k]]], s = gfx.flat ? (k ? null : [.7, 1, 1, .7]) : !k ? [1, .72, .72, 1] : k === 1 ? [.8, 1, 1, .8] : null; b.quad(B2.v[k], B2.v[k + 1], A.v[k + 1], A.v[k], uv.slice().reverse(), c, s && [s[3], s[2], s[1], s[0]]); } }
}

// lo pintado en la calzada solo se dibuja a la distancia a la que se distingue
const CALCAS = [];
escucha('luces', cam => { const p = cam.position, D = gfx.flat ? 48 : gfx.quality === 'alta' ? 120 : 60; for (const m of CALCAS) { const c = m.geometry.boundingSphere; m.visible = Math.hypot(c.center.x - p.x, c.center.y - p.y, c.center.z - p.z) < D + c.radius; } });

/* ---------- aceras ---------- */
const ACERAS_ = { via: 'granito', centro: 'granito', austrias: 'granito', salamanca: 'losa', alto: 'losa', lavapies: 'loseta', malasana: 'loseta', barrio: 'loseta' }, PEATON = { austrias: 'adoquin', lavapies: 'adoquin', malasana: 'espiga', centro: 'granito' };
const pavimentoDe = (e, tabla) => { const p = edgePt(e, e.len / 2, 0); return tabla[zonaDe(p.x, p.z, e.name || '', 0)] || (tabla === PEATON ? 'espiga' : 'losa'); };
// el suelo de la ciudad, en los mismos triángulos que el relieve: sin astillas, y sin lo que queda debajo de las casas
function tierra(b) {
  const o = new Batch(), n = b.p.length / 9; for (let t = 0; t < n; t++) { const i = t * 9; if (b.n[i + 1] > .9 && Math.abs(b.p[i + 1]) + Math.abs(b.p[i + 4]) + Math.abs(b.p[i + 7]) < 3e-4) continue; for (const [k, s] of [['p', 9], ['n', 9], ['c', 9], ['u', 6]]) for (let q = t * s; q < t * s + s; q++) o[k].push(b[k][q]); }
  const C = LANDS[0], P = 18, X0 = -1056, Z0 = -570, L = LAKE, lago = convexo([[L.x - L.hw, L.z - L.hd], [L.x + L.hw, L.z - L.hd], [L.x + L.hw, L.z + L.hd], [L.x - L.hw, L.z + L.hd]]), borde_ = []; for (let i = 0; i < 60; i++) { const a = i / 60 * 6.2832, c = Math.cos(a), s = Math.sin(a), h = (C.hw - C.r) * Math.abs(c) + (C.hd - C.r) * Math.abs(s) + C.r; borde_.push([c, s, C.x * c + C.z * s + h]); }
  const casas = solids.filter(s => s.big && s.h > 4), tapa = v => casas.find(s => bajoCasa(s, v)), quita = [lago, ...PISADO, ...VADOS];
  for (let i = Math.floor((C.x - C.hw - X0) / P); i * P + X0 < C.x + C.hw; i++) for (let j = Math.floor((C.z - C.hd - Z0) / P); j * P + Z0 < C.z + C.hd; j++) {
    const x = X0 + i * P, z = Z0 + j * P; for (const T of [[[x, 0, z], [x + P, 0, z + P], [x + P, 0, z]], [[x, 0, z], [x, 0, z + P], [x + P, 0, z + P]]]) {
      let q = T; if (landDist(C, x + P / 2, z + P / 2) > -12) for (const l of borde_) { q = corta(q, v => l[0] * v[0] + l[1] * v[2] - l[2])[0]; if (q.length < 3) break; } if (q.length < 3) continue;
      for (const p of restaTodo([q], quita)) { const c = tapa(p[0]); if (c && p.every(v => bajoCasa(c, v))) continue; for (let k = 1; k < p.length - 1; k++) { const a = area([p[0], p[k], p[k + 1]].map(v => [v[0], v[2]])); if (Math.abs(a) < 1e-4) continue; for (const v of a > 0 ? [p[0], p[k + 1], p[k]] : [p[0], p[k], p[k + 1]]) { o.p.push(v[0], 0, v[2]); o.n.push(0, 1, 0); o.c.push(1, 1, 1); o.u.push(0, 0); } } }
    }
  }
  for (const nn of Object.values(NODES)) if (nn.rb) { const g = new THREE.CircleGeometry(nn.rb * .4 + .42, 30); g.rotateX(-Math.PI / 2); g.translate(nn.x, 0, nn.z); o.add(g, '#ffffff'); }
  b.p = o.p; b.n = o.n; b.c = o.c; b.u = o.u;
}
const bajoCasa = (s, v) => s.r ? Math.abs((v[0] - s.r.cx) * s.r.c + (v[2] - s.r.cz) * s.r.s) < s.r.hw - .1 && Math.abs(-(v[0] - s.r.cx) * s.r.s + (v[2] - s.r.cz) * s.r.c) < s.r.hd - .1 : v[0] > s.x0 + .1 && v[0] < s.x1 - .1 && v[2] > s.z0 + .1 && v[2] < s.z1 - .1;
function construyeCalzada({ walk, grass, asphalt, marks, calco }) {
  const S = {}; for (const k of Object.keys(PIEZAS)) S[k] = new Batch(); S.asfalto = asphalt;
  // baldosas alineadas con su calle
  const pon = (n, e, pols, y, col) => { const m = PIEZAS[n].m, b = S[n], c = new THREE.Color(col || '#ffffff').convertSRGBToLinear(); for (const p of pols) for (let k = 1; k < p.length - 1; k++) { let t = [p[0], p[k], p[k + 1]]; if (area(t.map(v => [v[0], v[2]])) > 0) t = [t[0], t[2], t[1]]; for (const v of t) { const X = v[0] - e.a.x, Z = v[2] - e.a.z; b.p.push(v[0], y, v[2]); b.n.push(0, 1, 0); b.c.push(c.r, c.g, c.b); b.u.push((X * e.dx + Z * e.dz) / m, (X * e.dz - Z * e.dx) / m); } } };
  const pol = V => [V.p.map(v => [v[0], 0, v[1]])], bandas = [], bajo = v => Math.max(v[0][1], v[1][1], v[2][1]) < .06;
  for (const e of EDGES) if (!e.ped && !e.quiet) { const n = pavimentoDe(e, ACERAS_), t = ['#ffffff', '#f3efe6', '#eceef0', '#fbf3ea'][Math.round(e.len * 7) % 4]; for (const s of [-1, 1]) { const V = tramo(e, 0, e.len, s * e.hw, s * (e.hw + e.ac)); pon(n, e, restaTodo(pol(V), [...PISADO, ...VADOS, ...bandas]), .008, t); bandas.push(V); } }
  for (const V of VADOS) {      // rampa de botones y sus dos costados
    const e = V.e, P = (t, o) => { const q = edgePt(e, V.t + t, V.s * (e.hw + o)), h = bajaVado(V, q.x, q.z); return [q.x, -h, q.z]; }, cu = (b, a, col) => { const n = PIEZAS[b].m, uv = q => q.map(v => { const X = v[0] - e.a.x, Z = v[2] - e.a.z; return [(X * e.dx + Z * e.dz) / n, (X * e.dz - Z * e.dx) / n]; }), g = area(a.map(v => [v[0], v[2]])) > 0 ? a.slice().reverse() : a; S[b].quad(g[0], g[1], g[2], g[3], uv(g), col); }, n = pavimentoDe(e, ACERAS_);
    cu('botones', [P(0, 0), P(3, 0), P(3, 1.5), P(0, 1.5)], '#ffffff'); cu(n, [P(0, 0), P(0, 1.5), P(-.5, .75), P(-1, 0)], '#e9e6df'); cu(n, [P(3, 0), P(4, 0), P(3.5, .75), P(3, 1.5)], '#e9e6df');
  }
  recortaTanda(walk, PISADO, bajo); tierra(walk); recortaTanda(grass, VIAS, bajo);
  // calles peatonales: piezas propias y una franja lisa a cada lado
  EDGES.forEach((e, i) => { if (!e.ped) return; const n = /Huertas|Estudios/.test(e.name) ? 'espiga' : pavimentoDe(e, PEATON), y = .02 + (i % 7) * .0016; const hw = e.hw - .5; pon(n, e, restaTodo(pol(tramo(e, 0, e.len, -hw, hw)), PISADO), y); for (const s of [-1, 1]) { pon(n === 'losa' ? 'granito' : 'losa', e, restaTodo(pol(tramo(e, 0, e.len, s * hw, s * e.hw)), PISADO), y, '#d6d2ca'); } });
  // el resto (plazas, puentes, patios) es losa o granito alineado con el mapa
  for (let i = 0; i < walk.p.length; i += 9) if (walk.n[i + 1] > .9) { const llano = Math.abs(walk.p[i + 1]) < 1e-4, n = llano ? 'losa' : 'granito', b = S[n], m = PIEZAS[n].m, k = llano ? 1 : 1.12; for (let q = i; q < i + 9; q += 3) { b.p.push(walk.p[q], walk.p[q + 1], walk.p[q + 2]); b.n.push(0, 1, 0); b.c.push(walk.c[q] * k, walk.c[q + 1] * k, walk.c[q + 2] * k); b.u.push(walk.p[q] / m, walk.p[q + 2] / m); } }
  bordillos(S.bordillo); recortaTanda(asphalt, HOYOS, () => true); recortaTanda(calco, HOYOS, () => true); for (const k of ['p', 'n', 'c', 'u']) for (const v of calco.asf[k]) asphalt[k].push(v); hunde(asphalt); hunde(marks); hunde(calco);
  for (const [q, b] of Object.entries(S)) { if (!b.p.length) continue; if (q === 'asfalto') for (let i = 0; i < b.p.length / 3; i++) { b.u[i * 2] = b.p[i * 3] / 3.2; b.u[i * 2 + 1] = b.p[i * 3 + 2] / 3.2; } const g = b.chunks(matSuelo(q, q !== 'losa' ? { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 } : null), false, q === 'asfalto' ? 3 : 4, 128);      // después de las casas: así no se pinta lo que tapan
    g.name = 'suelo_' + q; city.add(g); }
  if (calco.agua.p.length) { hunde(calco.agua); const m = new THREE.Mesh(calco.agua.geo(), M(std({ color: 0x2a2c2e, roughness: .06, metalness: .35 }, 1.4))); m.receiveShadow = true; city.add(m); }
  const c = calco.chunks(matCalco(), false, 1, 40); c.name = 'suelo_calco'; city.add(c); CALCAS.length = 0; for (const m of c.children) { m.geometry.computeBoundingSphere(); CALCAS.push(m); }
  rejillaCalzada(); escalonDe(hundido);
}

export { HOYOS, construyeCalzada, convexo, corta, cruces, enOtra, enVia, hundido, trazaVias };
