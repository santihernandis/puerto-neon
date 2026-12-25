/* Lo que le pasa a una calle con los años: baches con hueco, badenes, parches, grietas, tapas, manchas y pintura gastada. */
import { SHOPS } from '../contenido/locales.js';
import { gfx, seeded } from '../motor/gfx.js';
import { CALCO } from '../motor/pavimentos.js';
import { HOYOS, convexo, cruces, enOtra, enVia } from './calzada.js';
import { carriles, edgeBy, edgePt, ejeCarril } from './madrid.js';
const BACHES = [];       // {x, z, dx, dz, hw, lado, h}: franja que cruza la calle (o solo un carril)
// calcomanía: cuadro n de la lámina, centrada en (t, o) de la calle; trozo = parte del cuadro que se usa
function calca(b, e, n, t, o, largo, ancho, y, col, trozo, giro) {
  const k = CALCO[n], u0 = (k % 4) / 4, v0 = (k >> 2) / 4, q = trozo || [.02, .02, .98, .98], c = Math.cos(giro || 0), s = Math.sin(giro || 0), P = (a, d) => { const p = edgePt(e, t + a * c - d * s, o + a * s + d * c); return [p.x, y, p.z]; }, U = (a, d) => [u0 + a / 4, v0 + d / 4];
  const p = [P(-largo / 2, -ancho / 2), P(largo / 2, -ancho / 2), P(largo / 2, ancho / 2), P(-largo / 2, ancho / 2)], u = [U(q[0], q[1]), U(q[0], q[3]), U(q[2], q[3]), U(q[2], q[1])], arriba = (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]) > 0;
  if (arriba) b.quad(p[0], p[1], p[2], p[3], u, col || '#ffffff'); else b.quad(p[3], p[2], p[1], p[0], [u[3], u[2], u[1], u[0]], col || '#ffffff');
}
// pintura vial: un trozo al azar del cuadro gastado, a su escala (3 m por cuadro)
function pinta_(b, e, r, t0, t1, o0, o1, col) { const q = edgePt(e, (t0 + t1) / 2, (o0 + o1) / 2); if (enOtra(e, q.x, q.z)) return; const L = t1 - t0, W = Math.abs(o1 - o0), a = Math.min(.94, W / 3), l = Math.min(.94, L / 3), x = .03 + r() * (.94 - a), z = .03 + r() * (.94 - l); calca(b, e, 'pintura', (t0 + t1) / 2, (o0 + o1) / 2, L, W, .042, col, [x, z, x + a, z + l]); }

/* socavón: se recorta el asfalto y debajo queda un hueco con el borde roto, la capa de abajo a la vista y, a veces, agua */
function socavon(b, e, t, l, r) {
  const n = 11, R0 = .42 + r() * .38, est = 1.15 + r() * .5, w = e.hw, y = .024, radios = Array.from({ length: n }, () => R0 * (.8 + r() * .34)), P = (k, q, h) => { const g = -k / n * 6.2832, d = radios[(k % n + n) % n] * q, p = edgePt(e, t + Math.cos(g) * d * est, Math.max(-w + .4, Math.min(w - .4, l + Math.sin(g) * d))); return [p.x, h, p.z]; };
  let casco = Array.from({ length: n }, (_, k) => { const p = P(k, 1, 0); return [p[0], p[2]]; });
  // envolvente convexa, que es lo que se puede restar
  casco.sort((a, c) => a[0] - c[0] || a[1] - c[1]); const media = L => { const h = []; for (const p of L) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; casco = [...media(casco), ...media(casco.slice().reverse())];
  HOYOS.push(convexo(casco)); const c = edgePt(e, t, l), uv = p => [p[0] / 3.2, p[2] / 3.2], tri = (A, B, C2, D, col, k) => { const v = [A, B, C2, D]; const g = (B[2] - A[2]) * (C2[0] - A[0]) - (B[0] - A[0]) * (C2[2] - A[2]); if (g < 0) { v.reverse(); if (k) k = k.slice().reverse(); } b.calco.asf.quad(v[0], v[1], v[2], v[3], v.map(uv), col, k); }, P0 = casco.flatMap((p, k) => { const q = casco[(k + 1) % casco.length], N = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / (gfx.low ? .34 : .13))); return Array.from({ length: N }, (_, i) => [p[0] + (q[0] - p[0]) * i / N, p[1] + (q[1] - p[1]) * i / N]); }), m = P0.length;
  // el corte del asfalto es convexo; el labio que se ve, dentado
  const mella = P0.map(() => .72 + r() * .26), aro = (f, h, a) => P0.map((p, i) => { const q = f(i); return [c.x + (p[0] - c.x) * q, h + (a ? (r() - .5) * a : 0), c.z + (p[1] - c.z) * q]; }), A0 = aro(() => 1.01, y + .004), A1 = aro(i => mella[i], y + .002), A2 = aro(i => mella[i] - .05, y - .045, .012), A3 = aro(() => .45, y - .08, .02);
  for (let i = 0; i < m; i++) { const j = (i + 1) % m; tri(A0[i], A0[j], A1[j], A1[i], '#ffffff', [1, 1, .8, .8]); tri(A1[i], A1[j], A2[j], A2[i], '#7d7975', [.8, .8, .5, .5]); tri(A2[i], A2[j], A3[j], A3[i], '#cfc3b0', [.7, .7, 1, 1]); { const o = [c.x, y - .085, c.z], v = [o, A3[i], A3[j]], q = (v[1][2] - o[2]) * (v[2][0] - o[0]) - (v[1][0] - o[0]) * (v[2][2] - o[2]); if (q < 0) v.reverse(); b.calco.asf.quad(v[0], v[1], v[2], v[2], [...v, v[2]].map(uv), '#d9cdba'); } }
  if (r() < .45) { const g = aro(i => mella[i] - .06, y - .052); for (let i = 0; i < m; i++) { const j = (i + 1) % m, v = [[c.x, y - .05, c.z], g[j], g[i]], q = (v[1][2] - v[0][2]) * (v[2][0] - v[0][0]) - (v[1][0] - v[0][0]) * (v[2][2] - v[0][2]); if (q < 0) v.reverse(); b.calco.agua.quad(v[0], v[1], v[2], v[2], [[0, 0], [1, 0], [1, 1], [1, 1]], '#ffffff'); } }
  // gravilla suelta alrededor y asfalto cuarteado
  if (!gfx.low) for (let k = 0; k < 16; k++) { const g = r() * 6.283, d = R0 * (.5 + r() * 1.5), p = edgePt(e, t + Math.cos(g) * d * est, l + Math.sin(g) * d), s = .018 + r() * .032, q = new THREE.TetrahedronGeometry(s, 0); q.rotateY(r() * 6); q.translate(p.x, d < R0 * .9 ? y - .06 : y + s * .3, p.z); b.marks.add(q, ['#6b6964', '#8b867c', '#4b4a49'][k % 3]); }
  calca(b.calco, e, 'cuarteado', t, l, R0 * 5.4, R0 * 4.6, .034, '#ffffff', null, r() * 3);
}

/* badén: lomo trapezoidal de aglomerado con dientes de tiburón */
function lomo(b, e, m) {
  const h = .085, y = .03, F = [[-1.05, y - .004], [-.45, y + h], [.45, y + h], [1.05, y - .004]], Q = (t, o, d) => { const p = edgePt(e, m + F[t][0], o); return [p.x, F[t][1] + (d || 0), p.z]; };
  const cara = (B, p, col, uv) => { const g = (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]); if (g < 0) p = p.slice().reverse(); B.quad(p[0], p[1], p[2], p[3], uv || p.map(v => [v[0] / 3.2, v[2] / 3.2]), col); }, w = e.hw - .3;
  for (let i = 0; i < 3; i++) cara(b.asphalt, [Q(i, -w), Q(i + 1, -w), Q(i + 1, w), Q(i, w)], '#a5827a'); for (const s of [-1, 1]) cara(b.asphalt, [Q(0, s * w), Q(1, s * w), Q(2, s * w), Q(3, s * w)], '#8a6f69');
  const k = CALCO.pintura, U = [[.05, .05], [.2, .05], [.2, .25], [.05, .25]].map(([a, d]) => [(k % 4 + a) / 4, ((k >> 2) + d) / 4]); for (let o = -w + .2; o < w - .5; o += .95) for (const [a, c] of [[0, 1], [3, 2]]) cara(b.calco, [Q(a, o + .02, .012), Q(a, o + .66, .012), Q(c, o + .36, .01), Q(c, o + .32, .01)], '#ffffff', U);
}

// ejes de todos los carriles de una calle
const ejes = e => [1, -1].flatMap(d => Array.from({ length: carriles(e, d) }, (_, k) => ejeCarril(e, d, k)));
/* plazas de aparcamiento: tramos [t0, t1] a cada lado, sin pisar pasos de peatones, badenes, bocacalles ni la puerta del taller */
const LARGO_AP = 5.8, PASO_BAT = 3.75;      // largo de una plaza en línea; hueco de acera de una en batería
function filasDe(e, s) {
  if (e['filas' + s]) return e['filas' + s]; const a = e.a.cl + 9, z = e.len - e.b.cl - 9, m = (e.a.cl + e.len - e.b.cl) / 2 + 3, L = [];
  const sirve = t => { for (const u of [.4, LARGO_AP / 2, LARGO_AP - .4]) { const p = edgePt(e, t + u, s * (e.hw - .5)), q = edgePt(e, t + u, s * (e.hw + 1)); if (enOtra(e, p.x, p.z) || enVia(q.x, q.z) || Math.abs(t + u - m) < 3.6) return false; } return !SHOPS.some(k => { if (!k.drive) return false; const [x, y] = k.at.split(' '); if (edgeBy(x, y) !== e) return false; const c = e.len * (e.a.id === x ? k.f : 1 - k.f); return k.side === s && Math.abs(t + LARGO_AP / 2 - c) < 13; }); };
  let c = null; for (let t = a; t + LARGO_AP <= z; ) { if (sirve(t)) { if (c && Math.abs(c[1] - t) < .01) c[1] += LARGO_AP; else L.push(c = [t, t + LARGO_AP]); t += LARGO_AP; } else { c = null; t += 1; } } return e['filas' + s] = L;
}
const RAYA = ['#ffffff', '#ffffff', '#5c93d6', '#5fb488'];      // borde: blanca, o zona azul y verde de aparcamiento
function envejece(b, e, i) {
  const r = seeded(4000 + i * 13), hw = e.hw, a = e.a.cl + 3, z = e.len - e.b.cl - 3, L = z - a, K = b.calco, azar = (m, n) => m + r() * (n - m), lado = () => r() < .5 ? -1 : 1;
  // eje: doble línea si no hay mediana; entre carriles del mismo sentido, discontinua
  const larga = (o, c) => { for (let t = a; t < z; t += 3) pinta_(K, e, r, t, Math.min(z, t + 3), o - .06, o + .06, c); }, corta_ = o => { for (let t = a + 2; t < z - 2; t += 7) pinta_(K, e, r, t, t + 2.6, o - .05, o + .05); };
  if (!e.uni && !e.med) { if (e.car > 1) { larga(-.13); larga(.13); } else corta_(0); }
  if (e.uni) for (let k = 1; k < e.car; k++) corta_((k - e.car / 2) * e.paso); else for (const s of [-1, 1]) for (let k = 1; k < e.car; k++) corta_(s * (e.med + k * e.paso));
  if (e.med) for (const s of [-1, 1]) larga(s * (e.med + .18));
  // aparcamiento en fila: raya del borde y una marca entre plaza y plaza, blanca o de zona azul o verde
  if (e.ap) { const c = RAYA[Math.round(e.len) % 4]; for (const s of [-1, 1]) for (const [t0, t1] of filasDe(e, s)) { if (e.bateria) { const q = e.ap - .35, l = q * Math.SQRT2, o = s * (hw - .3 - q / 2); for (let t = t0 + 1; t < t1; t += PASO_BAT) { const x = r() * .5; calca(K, e, 'pintura', t, o, l, .12, .042, c, [x, .1 + x, x + .47, .14 + x], Math.PI / 4); } continue; } for (let t = t0; t < t1 - .1; t += LARGO_AP) pinta_(K, e, r, t, t + LARGO_AP, s * (hw - e.ap - .06), s * (hw - e.ap + .06), c); for (let t = t0; t < t1 + .1; t += LARGO_AP) pinta_(K, e, r, t - .06, t + .06, s * (hw - e.ap), s * (hw - .3), c); } }
  else if (!e.ap) for (const s of [-1, 1]) larga(s * (hw - .4));
  // flechas del sentido único, al entrar
  if (e.uni && L > 20) for (let k = 0; k < e.car; k++) { const o = (k + .5 - e.car / 2) * e.paso; pinta_(K, e, r, a + 4, a + 6.4, o - .08, o + .08); for (const s of [-1, 1]) for (let j = 0; j < 4; j++) pinta_(K, e, r, a + 6.4 + j * .22, a + 6.75 + j * .22, o + s * (.42 - j * .11), o + s * (.56 - j * .11)); }
  for (const t of cruces(e)) for (let k = -hw + .5; k < hw - .6; k += 1) pinta_(K, e, r, t, t + 3, k, k + .5);
  if (L < 8) return;
  // rodadas: por donde pasan las ruedas, el asfalto está más oscuro y pulido
  if (!gfx.flat) for (const m of ejes(e)) for (const o of [-.78, .78]) calca(K, e, 'rodada', (a + z) / 2, m + o, L, .75, .036, '#ffffff', [.02, .2, .98, .8]);
  // zanja de una obra, a lo largo o cruzando
  if (r() < .6 && L > 24) { const l = azar(8, Math.min(26, L * .6)), t = azar(a + l / 2, z - l / 2), o = lado() * azar(.8, hw - 1.6); for (let k = 0; k < l; k += 3) calca(K, e, 'zanja', t - l / 2 + k + 1.5, o, 3, .95, .035); }
  if (r() < .4) calca(K, e, 'zanja', azar(a + 2, z - 2), 0, hw * 2 - .7, .8, .0355, '#ffffff', null, 1.5708);
  for (let k = 0, n = Math.round(L / 26) + 1; k < n; k++) { const t = azar(a, z); calca(K, e, 'parche', t, azar(-hw + 1.4, hw - 1.4), azar(1.2, 3.4), azar(1, 2.1), .037, '#ffffff', null, (r() - .5) * .12); }
  for (let k = 0, n = Math.round(L / 15); k < n; k++) calca(K, e, r() < .72 ? 'grieta' : 'cuarteado', azar(a, z), azar(-hw + 1.2, hw - 1.2), azar(1.6, 3.6), azar(1.2, 2.4), .038, '#ffffff', null, azar(0, 6));
  for (let k = 0, n = Math.round(L / 30) + 1; k < n; k++) { calca(K, e, 'redonda', azar(a, z), lado() * hw * azar(.1, .5), .78, .78, .04, '#9a9a9a', null, azar(0, 6)); if (r() < .5) calca(K, e, 'cuadrada', azar(a, z), lado() * hw * .3, .95, .95, .04, '#9a9a9a'); }
  for (const s of [-1, 1]) for (let t = a + 5 + r() * 8; t < z; t += 27) { const q = edgePt(e, t, s * (hw - .5)); if (!enOtra(e, q.x, q.z)) calca(K, e, 'sumidero', t, s * (hw - .22), .62, .42, .046, '#8f8f8f'); }
  for (let k = 0, n = Math.round(L / 22); k < n; k++) calca(K, e, 'aceite', azar(a, z), r() < .5 || !e.ap ? ejes(e)[0] : lado() * (hw - 1), azar(.8, 1.9), azar(.7, 1.2), .039, '#ffffff', null, azar(0, 6)); if (r() < .3) calca(K, e, 'frenada', r() < .5 ? a + 4 : z - 4, ejes(e)[0], 6, 2, .0395, '#ffffff', [.02, .02, .98, .98], 1.5708 * 0);
  // registros de la acera
  const libre = (t, o) => { const q = edgePt(e, t, o); return !enVia(q.x, q.z, .4); };
  for (const s of [-1, 1]) for (let t = a + r() * 14; t < z; t += azar(11, 24)) { const q = r() < .6 ? .4 : .62; const o = s * (hw + azar(.7, 2.3)); if (libre(t, o)) calca(K, e, 'registro', t, o, q, q, .016, '#a2a2a2'); }
}
function pintaBaches(b, e, a, z) {
  if (z - a < 34) return; const pon = (t, lado, hw, h) => { const p = edgePt(e, t, 0); BACHES.push({ x: p.x, z: p.z, dx: e.dx, dz: e.dz, lado, hw, h }); };
  const m = (a + z) / 2 + 3; pon(m, 0, e.hw, 1); lomo(b, e, m);
  for (const [f, s] of [[.24, 1], [.78, -1]]) { const t = a + (z - a) * f, l = ejes(e)[s > 0 ? 0 : ejes(e).length - 1]; if (z - a < 60 && s < 0) continue; pon(t, -l, 1.5, .85); socavon(b, e, t, l, seeded(Math.round(t * 7 + e.len))); }
}

export { BACHES, LARGO_AP, PASO_BAT, envejece, filasDe, pintaBaches };
