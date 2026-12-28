/* Palacio, catedral y la plaza ajardinada que los une. Diseños propios inspirados en la zona: ni plantas, ni escudos, ni esculturas reales. */
import { enX, enZ } from '../nucleo/plano.js';
import { escucha } from '../nucleo/eventos.js';
import { gfx } from '../motor/gfx.js';
import { addSolid } from './world.js';
import { en } from './jardin.js';
import { losaEscalera, lotes, obra, pina, ponObra } from './sol.js';
import { pisaLatina } from './latina.js';
const PALACIO_R = { x: -258, z: -22 }, CATEDRAL = { x: -256, z: 58 }, HACIA_E = Math.PI / 2, REAL = { menudo: [] };
/* casas que tapaban el palacio y la catedral: se reservan (para no cambiar el resto de la ciudad) pero no se levantan */
// delante de estos sitios no se levantan casas: x0, x1, z0, z1 en coordenadas del plano (palacio, patio, estación, plaza de la cometa y basílica)
const ACCESOS = [[-231, -214, -53, 82], [-253, -234, 14, 34], [236, 245, 226, 236], [-163, -157, -178, -156], [-228, -196, 173, 181], [236, 256, -70, -58]].map(([a, b, c, d]) => [enX(a), enX(b), enZ(c), enZ(d)]);
const despejado = o => pisaLatina(o) || ACCESOS.some(([a, b, c, d]) => { const I = Math.ceil((b - a) / 4), K = Math.ceil((d - c) / 4); for (let i = 0; i <= I; i++) for (let k = 0; k <= K; k++) { const x = a + (b - a) * i / I - o.cx, z = c + (d - c) * k / K - o.cz; if (Math.abs(x * o.c + z * o.s) < o.hw && Math.abs(z * o.c - x * o.s) < o.hd) return true; } return false; });
const LP = '#d9cfb9', LP2 = '#c3b79d', LP3 = '#a3977f', GN = '#8f8a80', PZ = '#526070', PZ2 = '#475363', DO = '#cfa040', BRC = '#565443';

/* figura con túnica y una herramienta de oficio */
function figuraOficio(f, x, y, z, k, util, C, giro) {
  const c = Math.cos(giro || 0), s = Math.sin(giro || 0), q = (a, h, b) => [x + (a * c + b * s) * k, y + h * k, z + (b * c - a * s) * k];
  f.torno(x, y, z, [[.36, 0], [.33, .3], [.25, .9], [.2, 1.12], [.27, 1.42], [.22, 1.56], [.08, 1.64], [.08, 1.72]].map(p => [p[0] * k, p[1] * k]), C, 9, gfx.low ? null : (a, h) => h < y ? 1 : 1 + .06 * Math.sin(a * 7)).bola(...q(0, 1.84, 0), .13 * k, .165 * k, .14 * k, C, 8);
  f.hueso(q(-.24, 1.46, 0), q(-.32, 1.12, .12), .085 * k, .07 * k, C, 6).hueso(q(-.32, 1.12, .12), q(-.1, 1.02, .3), .07 * k, .05 * k, C, 6).hueso(q(.24, 1.46, 0), q(.4, 1.16, .1), .085 * k, .07 * k, C, 6).hueso(q(.4, 1.16, .1), q(.46, 1.3, .32), .07 * k, .05 * k, C, 6);
  if (util === 0) f.hueso(q(.46, .02, .34), q(.46, 2.05, .34), .03 * k, .03 * k, C, 5).bola(...q(.46, .16, .34), .16 * k, .2 * k, .1 * k, C, 6);                  // escoba
  else if (util === 1) f.box(...q(0, 1.06, .34), .42 * k, .06 * k, .32 * k, C).bola(...q(0, 1.14, .34), .19 * k, .1 * k, .13 * k, C, 7);                     // bandeja de pan
  else if (util === 2) f.hueso(q(.46, 1.3, .34), q(.46, 1.62, .34), .025 * k, .025 * k, C, 5).torno(...q(.46, 1.6, .34), [[.05, 0], [.12, .14], [.12, .3], [0, .4]].map(p => [p[0] * k, p[1] * k]), C, 6);      // candil
  else f.box(...q(-.02, 1.1, .34), .36 * k, .26 * k, .07 * k, C, -.5);                                                                                     // libro
}

/* ---------- palacio ---------- */
function palacioReal(B) {
  const P = PALACIO_R, { f, pano, caja, faja } = obra(B, P.x, P.z, HACIA_E), o = en(B.or, P.x, P.z, HACIA_E), t = en(B.te, P.x, P.z, HACIA_E), me = en(B.me, P.x, P.z, HACIA_E), baja = gfx.low, W = 34, D = 15, PA = '#e6dcc8', PA2 = '#d2c7b1';
  const cuerpo = (X, Z, w, d, alto, ancho) => { faja(X, Z, w, d, .35, .7, .4, GN); caja(X, Z, w, d, .7, 6, 0, ancho, '#c9c0ae', '#b8af9e'); faja(X, Z, w, d, 6.05, .4, .6, LP2); caja(X, Z, w, d, 6.2, 12, 1, ancho, PA, PA2); faja(X, Z, w, d, 12, .16, .2, LP2); caja(X, Z, w, d, 12.1, 15.9, 2, ancho, PA, PA2); faja(X, Z, w, d, 16.6, 1.5, .1, LP); faja(X, Z, w, d, 17.45, .25, .7, LP2); faja(X, Z, w, d, 17.75, .4, 1.3, LP); if (alto) { caja(X, Z, w, d, 17.9, alto, 2, ancho, PA, PA2); faja(X, Z, w, d, alto + .1, .4, 1, LP); } };
  cuerpo(0, 0, W, D, 0, 4.25); f.box(0, 18, 0, W * 2 - .3, .12, D * 2 - .3, '#a9a294');
  /* almohadillado del zócalo y pilastras gigantes */
  if (!baja) for (const y of [1.6, 2.6, 3.6, 4.6, 5.5]) for (const s of [-1, 1]) f.box(s * 21, y, D + .02, 25.6, .07, .12, LP3);
  const pil = (X, Z, w, d) => f.box(X, 11.1, Z, w, 9.7, d, LP).box(X, 15.7, Z, w + .22, .5, d + .22, LP2).box(X, 6.6, Z, w + .16, .7, d + .16, LP2);
  for (let i = 0; i <= 16; i++) { const X = -W + i * 4.25; if (Math.abs(X) < 9) continue; if (baja && i % 2) continue; pil(X, D + .1, .75, .5); if (!baja) pil(X, -D - .1, .75, .4); } for (let i = 1; i < 7; i++) for (const s of [-1, 1]) if (!baja || i % 2) pil(s * (W + .1), -D + i * D * 2 / 7, .4, .75);
  /* balaustrada con jarrones y figuras de oficios */
  const anda = (a, e) => { const L = Math.hypot(e[0] - a[0], e[1] - a[1]), ux = Math.abs(e[0] - a[0]) > .1, X = (a[0] + e[0]) / 2, Z = (a[1] + e[1]) / 2; f.box(X, 18.96, Z, ux ? L : .34, .16, ux ? .34 : L, LP).box(X, 18.05, Z, ux ? L : .4, .2, ux ? .4 : L, LP2); if (baja) f.box(X, 18.5, Z, ux ? L : .1, .8, ux ? .1 : L, LP2); else { const n = Math.round(L / .8); for (let i = 0; i <= n; i++) me.torno(a[0] + (e[0] - a[0]) * i / n, 18.1, a[1] + (e[1] - a[1]) * i / n, [[.1, 0], [.14, .28], [.06, .6], [.1, .82]], LP2, 4); } };
  for (const s of [-1, 1]) { anda([s * 9.4, D], [s * (W - 7.4), D]); anda([s * W, D - 7.6], [s * W, -D]); } anda([-W, -D], [W, -D]);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const X = s * (10.6 + i * 3.95); f.box(X, 18.6, D, .8, 1.2, .8, LP); if (i % 2) figuraOficio(f, X, 19.2, D, 1.25, i >> 1 ^ (s > 0 ? 2 : 0), LP, 0); else pina(f, X, 19.2, D, 1.05); }
  /* pabellones de las esquinas con tejado de pizarra */
  const mansarda = (X, Y, Z, w, d, h) => { const a = [[-w, d], [w, d], [w, -d], [-w, -d]], P2 = (q, k, y) => [X + q[0] * k, Y + y, Z + q[1] * k]; [[1.04, 0], [.86, .55], [.62, .85], [.4, 1]].forEach(([k, y], i, l) => { if (!i) return; const [k0, y0] = l[i - 1]; for (let j = 0; j < 4; j++) t.quad(P2(a[j], k0, y0 * h), P2(a[(j + 1) % 4], k0, y0 * h), P2(a[(j + 1) % 4], k, y * h), P2(a[j], k, y * h), j % 2 ? PZ2 : PZ); }); f.box(X, Y + h, Z, w * .84, .3, d * .84, LP2); };
  for (const s of [-1, 1]) { const X = s * (W - 3.6), Z = D - 3.6; caja(X, Z, 3.9, 3.9, 17.9, 21.4, 2, 3.9, PA, PA2); faja(X, Z, 3.9, 3.9, 21.5, .45, .9, LP); mansarda(X, 21.7, Z, 4, 4, 4); o.torno(X, 25.8, Z, [[.4, 0], [.5, .3], [.28, .8], [.08, 1.1], [.03, 2.2]], DO, 8); for (const a of [-1, 1]) for (const b of [-1, 1]) pina(f, X + a * 3.9, 21.7, Z + b * 3.9, .8); }
  /* cuerpo central: columnas, reloj de sol y cúpula cuadrada */
  const V = D + .28; pano([-8.6, V], [8.6, V], 6.2, 12, 1, 3.44, PA); pano([-8.6, V], [8.6, V], 12.1, 15.9, 2, 3.44, PA); for (const X of [-6.9, -3.45, 3.45, 6.9]) pano([X - 1.7, V], [X + 1.7, V], .7, 6, 0, 3.4, '#c9c0ae'); for (const X of [-8.6, -5.2, -2.9, 2.9, 5.2, 8.6]) { f.box(X, 3, V + .25, 1, 6, .8, LP2); f.torno(X, 6.2, V + .35, [[.5, 0], [.5, .35], [.37, .5], [.35, 3], [.3, 8.6], [.34, 8.7], [.52, 9.4], [.54, 9.9]], LP, 12); }
  f.box(0, 6.1, V + .4, 18, .3, 1.5, LP).box(0, 16.7, V + .2, 18.2, 1.4, 1.3, LP).box(0, 17.75, V + .3, 19, .4, 1.9, LP); f.torno(0, 3.6, V + .2, [[0, 0]], LP, 4); { const q = [], n = baja ? 6 : 12; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI; q.push([Math.cos(a) * 2.3, 3.55 + Math.sin(a) * 2, V + .3]); } for (let i = 1; i <= n; i++) f.hueso(q[i - 1], q[i], .24, .24, LP, 5); for (const s of [-1, 1]) f.box(s * 2.32, 1.8, V + .3, .5, 3.6, .5, LP); }
  if (!baja) for (let i = 0; i <= 44; i++) o.hueso([-8.4 + i * .3818, 6.2, V + 1.05], [-8.4 + i * .3818, 7.2, V + 1.05], .02, .02, '#23272a', 4); o.hueso([-8.4, 7.22, V + 1.05], [8.4, 7.22, V + 1.05], .045, .045, '#23272a', 5);
  caja(0, 9.4, 8.6, 5.6, 17.9, 21.9, 2, 3.44, PA, PA2); faja(0, 9.4, 8.6, 5.6, 22.05, .45, 1, LP); f.quad([-6, 22.2, V + .5], [6, 22.2, V + .5], [0, 25.4, V + .5], [0, 25.4, V + .5], LP2); for (const s of [-1, 1]) { f.hueso([s * 6.1, 22.4, V + .5], [0, 25.5, V + .5], .24, .24, LP, 5); const i = s > 0 ? [6.1, 22.3] : [0, 25.5], j = s > 0 ? [0, 25.5] : [-6.1, 22.3]; t.quad([i[0], i[1], V + .5], [i[0], i[1], 6], [j[0], j[1], 6], [j[0], j[1], V + .5], PZ); pina(f, s * 8.3, 22.3, 14.7, 1.1); }
  { const n = baja ? 6 : 12; o.bola(0, 23.4, V + .55, .55, .55, .14, DO, 12); for (let i = 0; i < n; i++) { const a = i / n * 6.283; o.hueso([Math.sin(a) * .62, 23.4 + Math.cos(a) * .62, V + .56], [Math.sin(a) * 1, 23.4 + Math.cos(a) * .95, V + .56], .06, .012, DO, 4); } }
  mansarda(0, 22.3, 8, 7, 5.4, 5.2); f.torno(0, 27.5, 8, [[1.9, 0], [1.9, .3], [1.5, .4], [1.5, 2.4], [1.95, 2.6], [1.95, 2.8]], LP, 8); t.torno(0, 30.3, 8, [[1.85, 0], [1.6, .7], [.8, 1.4], [.25, 2], [.04, 3.4]], PZ, 12); o.bola(0, 33.7, 8, .24, .24, .24, DO, 8);
}

/* ---------- catedral ---------- */
function catedral(B) {
  const P = CATEDRAL, { f, pano, caja, faja, curva } = obra(B, P.x, P.z, HACIA_E), o = en(B.or, P.x, P.z, HACIA_E), t = en(B.te, P.x, P.z, HACIA_E), es = en(B.es, P.x, P.z, HACIA_E), baja = gfx.low, C = '#dcd5c6', C2 = '#cac2b1', T = 6.2832;
  /* naves bajas, contrafuertes y nave central con cubierta a dos aguas */
  faja(0, -2, 12, 20, .4, .8, .5, GN); caja(0, -2, 12, 20, .8, 9.6, 3, 4, C2, C2); faja(0, -2, 12, 20, 9.7, .4, .8, LP); for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) { const Z = -21 + i * 4; f.box(s * 12.35, 5.4, Z, 1, 10.8, .8, LP2); pina(f, s * 12.35, 10.8, Z, .85); if (!baja && i) f.hueso([s * 12.1, 10, Z], [s * 7.6, 13.4, Z], .26, .26, LP2, 4); } t.quad(...(s > 0 ? [[12.3, 9.9, 18], [12.3, 9.9, -22], [7.4, 11.4, -22], [7.4, 11.4, 18]] : [[-12.3, 9.9, -22], [-12.3, 9.9, 18], [-7.4, 11.4, 18], [-7.4, 11.4, -22]]), PZ2); }
  caja(0, -2, 7.4, 20, 9.6, 14.6, 3, 4, C, C); faja(0, -2, 7.4, 20, 14.7, .35, .7, LP); t.quad([7.8, 14.8, 18], [7.8, 14.8, -22], [0, 19, -22], [0, 19, 18], PZ); t.quad([-7.8, 14.8, -22], [-7.8, 14.8, 18], [0, 19, 18], [0, 19, -22], PZ); for (const v of [18.02, -22.02]) f.quad([v > 0 ? -7.8 : 7.8, 14.8, v], [v > 0 ? 7.8 : -7.8, 14.8, v], [0, 19, v], [0, 19, v], C);
  /* crucero */
  caja(0, -4, 12, 5, 9.6, 14.6, 3, 4, C, C); faja(0, -4, 12, 5, 14.7, .35, .7, LP); t.quad([-12.3, 14.8, 1.3], [12.3, 14.8, 1.3], [12.3, 18.4, -4], [-12.3, 18.4, -4], PZ2); t.quad([12.3, 14.8, -9.3], [-12.3, 14.8, -9.3], [-12.3, 18.4, -4], [12.3, 18.4, -4], PZ2); for (const s of [-1, 1]) { f.quad([s * 12.02, 14.8, s * 1.3 - (s > 0 ? 0 : 5.3) - (s > 0 ? 0 : 1.4) + (s > 0 ? 0 : 1.4 - 2.7)], [s * 12.02, 14.8, s > 0 ? -9.3 : 1.3], [s * 12.02, 18.4, -4], [s * 12.02, 18.4, -4], C); }
  /* cimborrio y cúpula de escamas con nervios dorados */
  f.torno(0, 14.6, -4, [[7.6, 0], [7.6, 3.4], [7.9, 3.5], [7.9, 4], [7.1, 4.1]], C2, 8); curva(0, -4, 6.7, 0, T, baja ? 8 : 16, 18.6, 23.4, 3, C); f.torno(0, 23.4, -4, [[6.7, 0], [7.4, .3], [7.4, .7], [6.9, .8]], LP, 24); if (!baja) for (let i = 0; i < 16; i++) { const a = i / 16 * T; f.torno(Math.sin(a) * 6.95, 18.6, -4 + Math.cos(a) * 6.95, [[.26, 0], [.2, .3], [.18, 4.2], [.3, 4.8]], LP, 6); }
  t.torno(0, 24.2, -4, [[6.8, 0], [6.75, 1], [6.3, 2.8], [5.3, 4.7], [3.9, 6.2], [2.4, 7.2], [1.4, 7.5]], PZ, 32); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * T, s = Math.sin(a), c = Math.cos(a); o.cinta([[6.86, 24.4], [6.36, 27], [5.36, 28.95], [3.96, 30.4], [2.4, 31.45]].map(p => [s * p[0], p[1], -4 + c * p[0]]), .12, DO); }
  f.torno(0, 31.6, -4, [[1.7, 0], [1.7, .3], [1.2, .4], [1.2, 2.8], [1.65, 3], [1.65, 3.3]], LP, 10); t.torno(0, 34.9, -4, [[1.5, 0], [1.2, .7], [.5, 1.2], [.12, 1.7]], PZ, 12); o.hueso([0, 36.4, -4], [0, 38.6, -4], .07, .07, DO, 5).hueso([-.6, 37.8, -4], [.6, 37.8, -4], .07, .07, DO, 5);
  /* fachada: pórtico de dos alturas, rosetón y frontón */
  const V = 18.1; f.box(0, 7.4, V - .3, 12.8, 14.8, .8, C); for (const X of [-4.3, 4.3]) pano([X - 1.4, V + .14], [X + 1.4, V + .14], .8, 6, 4, 2.8, C); { const n = baja ? 6 : 12; for (let i = 0; i < n; i++) { const a = i / n * Math.PI, e = (i + 1) / n * Math.PI; f.hueso([Math.cos(a) * 2.4, 3.6 + Math.sin(a) * 2.1, V + .3], [Math.cos(e) * 2.4, 3.6 + Math.sin(e) * 2.1, V + .3], .26, .26, LP, 5); } for (const s of [-1, 1]) f.box(s * 2.45, 1.8, V + .3, .55, 3.6, .55, LP); }
  for (const X of [-6, -2.95, 2.95, 6]) f.torno(X, .1, V + .75, [[.52, 0], [.52, .4], [.38, .55], [.34, 5.6], [.55, 6.2], [.55, 6.5]], LP, 12).torno(X, 7.5, V + .6, [[.42, 0], [.42, .3], [.3, .42], [.27, 5.4], [.45, 6], [.45, 6.3]], LP, 12); f.box(0, 6.9, V + .5, 13.4, .7, 1.8, LP).box(0, 7.3, V + .5, 13.8, .16, 2.1, LP2).box(0, 14.2, V + .4, 13.4, .8, 1.6, LP); f.quad([-6.9, 14.6, V + 1.1], [6.9, 14.6, V + 1.1], [0, 18, V + 1.1], [0, 18, V + 1.1], C2); for (const s of [-1, 1]) { f.hueso([s * 7, 14.7, V + 1.1], [0, 18.1, V + 1.1], .26, .26, LP, 5); const i = s > 0 ? [7, 14.6] : [0, 18.1], j = s > 0 ? [0, 18.1] : [-7, 14.6]; t.quad([i[0], i[1], V + 1.1], [i[0], i[1], 17], [j[0], j[1], 17], [j[0], j[1], V + 1.1], PZ); } o.bola(0, 15.9, V + 1.15, .5, .5, .12, DO, 10);
  { const Y = 10.6, z = V + .16, n = baja ? 8 : 12, R = 1.75, col = ['#c8574a', '#d9a441', '#3f7fa6', '#4f9468']; for (let i = 0; i < n; i++) { const a = i / n * T, e = (i + 1) / n * T, q = (x, r) => [Math.sin(x) * r, Y + Math.cos(x) * r, z]; es.quad(q(a, .5), q(e, .5), q(e, R), q(a, R), col[i % 4]); f.hueso([...q(a, .42).slice(0, 2), z + .06], [...q(a, R).slice(0, 2), z + .06], .05, .05, LP, 4).hueso([...q(a, R + .1).slice(0, 2), z + .05], [...q(e, R + .1).slice(0, 2), z + .05], .17, .17, LP, 5); } es.bola(0, Y, z, .46, .46, .06, '#e8c15a', 10); figuraOficio(f, -4.4, 7.4, V + .4, 1.5, 2, LP, 0); figuraOficio(f, 4.4, 7.4, V + .4, 1.5, 3, LP, 0); }
  for (const y of [.12, .24]) { const zc = V + 1.3 - y * 1.6, w = 12 - y * 6; f.box(0, y / 2, zc, w, y, 1, LP2); losaEscalera(f.m, -w / 2, w / 2, zc - .5, zc + .5, y); }
  /* torres con cuerpo de campanas y aguja */
  for (const s of [-1, 1]) { const X = s * 9, Z = 17; faja(X, Z, 2.7, 2.7, .5, 1, .4, GN); caja(X, Z, 2.7, 2.7, 1, 8, 3, 5.4, C, C2); faja(X, Z, 2.7, 2.7, 8, .35, .6, LP); caja(X, Z, 2.7, 2.7, 8.2, 14.6, 3, 5.4, C, C2); faja(X, Z, 2.7, 2.7, 14.7, .35, .6, LP); caja(X, Z, 2.7, 2.7, 14.9, 19, 2, 5.4, C, C2); faja(X, Z, 2.7, 2.7, 19.1, .5, .9, LP);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { f.box(X + a * 2.1, 21.8, Z + b * 2.1, 1.2, 5, 1.2, C).box(X + a * 2.5, 10, Z + b * 2.5, .8, 18, .8, LP2); pina(f, X + a * 2.5, 25, Z + b * 2.5, 1.2); } f.box(X, 24.4, Z, 5.4, .8, 5.4, C).box(X, 24.95, Z, 6.2, .35, 6.2, LP); o.torno(X, 21, Z, [[.95, 0], [.8, .25], [.62, 1], [.36, 1.5], [0, 1.6]], '#7d6234', 12).hueso([X, 22.6, Z], [X, 24.2, Z], .08, .08, '#3a3a38', 4);
    f.torno(X, 25.1, Z, [[2.3, 0], [2.3, 1.6], [2.6, 1.7], [2.6, 2]], C, 8); t.torno(X, 27.1, Z, [[2.5, 0], [2.1, .9], [1.3, 1.8], [1, 2.4], [.7, 4.4], [.05, 8.4]], PZ, 8); o.bola(X, 35.5, Z, .2, .2, .2, DO, 7).hueso([X, 35.5, Z], [X, 37, Z], .05, .05, DO, 4).hueso([X - .4, 36.5, Z], [X + .4, 36.5, Z], .05, .05, DO, 4); }
}

/* ---------- plaza: parterres, estatuas de oficios y verja del patio ---------- */
function plazaReal(B) {
  const f = en(B.pi, 0, 0, 0), v = en(B.ve, 0, 0, 0), o = en(B.or, 0, 0, 0), b = en(B.br, 0, 0, 0), me = en(B.me, 0, 0, 0), baja = gfx.low, X = -226, H = '#3d6131', H2 = '#4a7039', FL = ['#b8303f', '#d9a83a', '#8a4aa0', '#e7dfd2'];
  const parterre = (z, L, util) => { const w = 4.6; f.box(X, .1, z, w * 2 + .7, .2, L * 2 + .7, LP2); v.box(X, .13, z, w * 2, .2, L * 2, '#5f8540');
    for (const s of [-1, 1]) { v.box(X + s * (w - .4), .42, z, .55, .5, L * 2 - .3, H); for (const k of [-1, 1]) { v.box(X + s * (w / 2 + .5), .42, z + k * (L - .4), w - 1, .5, .55, H); v.torno(X + s * (w - .5), .2, z + k * (L - .5), [[.62, 0], [.66, .3], [.4, 1.5], [.03, 2.7]], H2, 8); } }
    /* arriate en rombo con flores */
    const n = baja ? 20 : 72; for (let i = 0; i < n; i++) { const a = i / n * 4, k = a | 0, u = a - k, A = [[0, 1], [1, 0], [0, -1], [-1, 0]], p = A[k], q = A[(k + 1) % 4], x = X + (p[0] + (q[0] - p[0]) * u) * 2.9, y = z + (p[1] + (q[1] - p[1]) * u) * (L - 2.2), m = baja ? 1.7 : 1 + i * 3 % 4 * .1; v.bola(x, .3, y, .2 * m, .18 * m, .2 * m, H2, 5); me.bola(x + .04, .42 + .06 * m, y, .13 * m, .09 * m, .13 * m, FL[(i / 6 | 0) % 4], 5); }
    f.box(X, .5, z, 1.7, .6, 1.7, LP3).box(X, 1.35, z, 1.2, 1.3, 1.2, LP).box(X, 2.06, z, 1.5, .16, 1.5, LP2); figuraOficio(b, X, 2.14, z, 1.35, util, BRC, HACIA_E); addSolid(X - .8, X + .8, z - .8, z + .8, 4); };
  parterre(-42, 8.6, 0); parterre(-7, 8.6, 1); parterre(27, 7, 2); parterre(73, 6.5, 3);
  /* verja del patio entre el palacio y la catedral, con la puerta siempre abierta */
  const VX = -241, tramo = (a, e) => { const L = e - a, n = Math.round(L / (baja ? .7 : .34)); f.box(VX, .35, (a + e) / 2, .5, .7, L, LP3); for (const y of [.95, 2.75]) o.box(VX, y, (a + e) / 2, .07, .07, L, '#22282a'); for (let i = 0; i <= n; i++) { const z = a + L * i / n; me.hueso([VX, .7, z], [VX, 3.05, z], .025, .025, '#22282a', 4).hueso([VX, 3.05, z], [VX, 3.3, z], .06, .005, DO, 4); } addSolid(VX - .25, VX + .25, a, e, 3.2); };
  tramo(13, 24); tramo(34, 45); for (const z of [24.3, 33.7]) { f.box(VX, 2, z, 1.1, 4, 1.1, LP).box(VX, 4.1, z, 1.45, .25, 1.45, LP2); pina(f, VX, 4.2, z, 1.2); addSolid(VX - .55, VX + .55, z - .55, z + .55, 4); }
}
function construyePalacioReal() {
  for (const [g, d] of [[palacioReal, 95], [catedral, 95], [plazaReal, 85]]) { const B = lotes(); g(B); const r = ponObra(B); if (r.me) for (const m of r.me.children) REAL.menudo.push([m, d]); }
  REAL.menudo.forEach(q => { const g = q[0].geometry; g.computeBoundingSphere(); });
}
escucha('luces', cam => { const p = cam.position; for (const [m, d] of REAL.menudo) { const s = m.geometry.boundingSphere, c = s.center; m.visible = Math.hypot(p.x - c.x, p.z - c.z) < (gfx.low ? d * .6 : d) + s.radius * .5; } });

export { construyePalacioReal, despejado, figuraOficio };
