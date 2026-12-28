/* Sol y Gran Vía: casa del reloj, el farolero a caballo, el gato del madroño y tres edificios con cúpula, proa y antena. Diseños propios: no reproducen edificios ni esculturas reales. */
import { escucha } from '../nucleo/eventos.js';
import { Batch, M, gfx, groundTex, lampMats, lin, lowSeg, std } from '../motor/gfx.js';
import { addSolid, city } from './world.js';
import { solids } from '../motor/colisiones.js';
import { en } from './jardin.js';
import { CELDAS, laminaVanos } from './cibeles.js';
const RELOJ = { x: -20, z: 21, y: 18.2, agujas: [] };
const JINETE = { x: -6, z: -8 }, GATO_M = { x: 28, z: -1 }, RADIO_T = { x: 4, z: -129 }, PROA = { x: -74, z: -80 }, ROTONDA = { x: 83, z: -65.5 };
const PS = '#d6cab2', PS2 = '#bfb196', PS3 = '#a2947a', TEJA_S = '#9a5b42', PIZ = '#55616e', BRO = '#5f5a42', BRO2 = '#746c4c', DOR = '#cfa040';

/* paños con ventanas; una de cada tres se queda a oscuras de noche */
function obra(B, x, z, giro) {
  const f = en(B.pi, x, z, giro), w = en(B.va, x, z, giro); let k = 1;
  const pano = (a, e, y0, y1, c, ancho, col) => { const n = Math.max(1, Math.round(Math.hypot(e[0] - a[0], e[1] - a[1]) / ancho)), P = i => [a[0] + (e[0] - a[0]) * i / n, a[1] + (e[1] - a[1]) * i / n]; for (let i = 0; i < n; i++) { const p = P(i), q = P(i + 1), t = typeof c === 'function' ? c(i, n) : c; k = k * 16807 % 2147483647; w.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], col, [[(t + .004) / CELDAS, 0], [(t + .996) / CELDAS, 0], [(t + .996) / CELDAS, 1], [(t + .004) / CELDAS, 1]], k % 3 ? B.va : B.vo); } };
  const caja = (X, Z, W, D, y0, y1, c, ancho, col, col2, delante) => { const r = [[X - W, Z + D], [X + W, Z + D], [X + W, Z - D], [X - W, Z - D]]; for (let i = 0; i < 4; i++) pano(r[i], r[(i + 1) % 4], y0, y1, i === 0 && delante ? delante : c, ancho, i % 2 ? col2 || col : col); };
  const curva = (X, Z, R, a0, a1, n, y0, y1, c, col) => { for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n; pano([X + Math.sin(p) * R, Z + Math.cos(p) * R], [X + Math.sin(q) * R, Z + Math.cos(q) * R], y0, y1, c, 99, col); } };
  const faja = (X, Z, W, D, y, h, s, col) => f.box(X, y, Z, W * 2 + s, h, D * 2 + s, col || PS2);
  return { f, pano, caja, curva, faja };
}
const pina = (f, X, y, Z, k) => f.torno(X, y, Z, [[.3 * k, 0], [.3 * k, .4 * k], [.16 * k, .5 * k], [.3 * k, .85 * k], [.24 * k, 1.1 * k], [.02, 1.7 * k]], PS, 7);

/* esfera con números y agujas que dan la hora del juego; m la coloca (mira hacia +z) */
function esferaReloj(B, m) {
  const disco = (g, col, b) => b.add(g, col, m), c = (r, h, q, col, b) => { const g = new THREE.CylinderGeometry(r, r, h, lowSeg(28)); g.rotateX(Math.PI / 2); g.translate(0, 0, q); disco(g, col, b); }; c(1.78, .2, 2.34, DOR, B.or); c(1.58, .1, 2.44, '#f6f0dc', B.es); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, g = new THREE.BoxGeometry(i % 3 ? .08 : .15, i % 3 ? .22 : .36, .04); g.translate(0, 1.27, 2.5); g.rotateZ(a); disco(g, '#24211d', B.or); }
    for (const [l, an, q] of [[.8, .16, 2.55], [1.22, .1, 2.6]]) { const s = new THREE.BoxGeometry(an, l + .25, .04); s.translate(0, l / 2 - .1, q); const h = new THREE.Mesh(s, M(std({ color: lin('#1c1a17'), roughness: .6 }, .3))), g = new THREE.Group(); g.matrixAutoUpdate = false; g.matrix.copy(m); g.add(h); city.add(g); RELOJ.agujas.push({ h, larga: l > 1, g }); }
}

/* ---------- casa del reloj ---------- */
function casaReloj(B) {
  const { f, caja, faja } = obra(B, RELOJ.x, RELOJ.z, Math.PI), o = en(B.or, RELOJ.x, RELOJ.z, Math.PI), t = en(B.te, RELOJ.x, RELOJ.z, Math.PI), baja = gfx.low, W = 17, D = 7.4, R = '#c98f78', R2 = '#b98069';
  faja(0, 0, W, D, .3, .6, .4, PS3); caja(0, 0, W, D, .6, 4.9, 0, 3.4, PS, PS2, (i, n) => i === n >> 1 ? 4 : 0); faja(0, 0, W, D, 5, .3, .5); caja(0, 0, W, D, 5.15, 9, 1, 3.1, R, R2); faja(0, 0, W, D, 9.05, .2, .35); caja(0, 0, W, D, 9.15, 11.9, 2, 3.1, R, R2); faja(0, 0, W, D, 11.8, .3, .4, PS3); faja(0, 0, W, D, 12.1, .32, 1.1, PS);
  /* tejado a cuatro aguas con buhardillas */
  { const Y = 12.26, H = 2.5, a = W + .4, b = D + .4, r = 11; t.quad([-a, Y, b], [a, Y, b], [r, Y + H, 0], [-r, Y + H, 0], TEJA_S); t.quad([a, Y, -b], [-a, Y, -b], [-r, Y + H, 0], [r, Y + H, 0], TEJA_S); t.quad([a, Y, b], [a, Y, -b], [r, Y + H, 0], [r, Y + H, 0], '#8c523b'); t.quad([-a, Y, -b], [-a, Y, b], [-r, Y + H, 0], [-r, Y + H, 0], '#8c523b'); }
  for (const s of [-1, 1]) for (const u of [6.6, 10.2, 13.4]) { f.box(s * u, 13.2, D - 1.2, 1.3, 1.5, 1.6, PS); o.box(s * u, 13.2, D - .38, .74, .95, .06, '#26313a'); t.box(s * u, 14.05, D - 1.2, 1.6, .16, 2, PIZ); }
  for (const s of [-1, 1]) { f.box(s * (W + .02), 6.2, D + .02, .9, 11.4, .5, PS2); pina(f, s * (W - .1), 12.3, D - .1, 1.1); }
  /* cuerpo central con frontón y balcón corrido */
  for (const u of [-4.9, -2, 2, 4.9]) f.torno(u, 5.2, D + .32, [[.42, 0], [.42, .3], [.29, .42], [.25, 5.6], [.42, 6.1], [.44, 6.5]], PS, 10).box(u, 2.6, D + .3, .9, 5.2, .7, PS2);
  f.box(0, 11.95, D + .3, 11.4, .5, 1.5, PS).box(0, 5.25, D + .75, 10.8, .2, 1.5, PS); { const Z = D + .95; f.quad([-5.8, 12.2, Z], [5.8, 12.2, Z], [0, 14.4, Z], [0, 14.4, Z], PS2); for (const s of [-1, 1]) { f.hueso([s * 5.9, 12.3, Z], [0, 14.5, Z], .2, .2, PS, 5); const A = [s * 5.9, 12.25], T = [0, 14.5]; const i = s > 0 ? A : T, j = s > 0 ? T : A; t.quad([i[0], i[1], Z], [i[0], i[1], 2], [j[0], j[1], 2], [j[0], j[1], Z], PIZ); } o.bola(0, 13.1, Z + .05, .5, .5, .14, DOR, 12); if (!baja) for (let i = 0; i < 9; i++) { const a = (i - 4) * .36; o.hueso([Math.sin(a) * .6, 13.1 + Math.cos(a) * .6, Z + .06], [Math.sin(a) * .95, 13.1 + Math.cos(a) * .85, Z + .06], .05, .01, DOR, 4); } }
  if (!baja) for (let i = 0; i <= 24; i++) o.hueso([-5.3 + i * .4417, 5.35, D + 1.42], [-5.3 + i * .4417, 6.3, D + 1.42], .022, .022, '#23272a', 4); o.hueso([-5.35, 6.32, D + 1.42], [5.35, 6.32, D + 1.42], .045, .045, '#23272a', 5);
  /* torre: cuerpo del reloj, templete de campana y chapitel */
  const Z = 5, y = RELOJ.y; f.box(0, 15.3, Z, 5.4, 1.6, 5, PS2).box(0, 18, Z, 4.6, 4.4, 4.6, PS).box(0, 20.3, Z, 5.2, .3, 5.2, PS2).box(0, 20.6, Z, 5.6, .24, 5.6, PS); for (const s of [-1, 1]) for (const v of [-1, 1]) { f.box(s * 2.2, 18, Z + v * 2.2, .7, 4.4, .7, PS2); pina(f, s * 2.4, 20.7, Z + v * 2.4, .9); }
  const cara = giro => esferaReloj(B, f.m.clone().multiply(new THREE.Matrix4().makeTranslation(0, y, Z)).multiply(new THREE.Matrix4().makeRotationY(giro)));
  cara(0); if (!baja) { cara(Math.PI / 2); cara(-Math.PI / 2); }
  for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; f.torno(Math.sin(a) * 1.55, 20.7, Z + Math.cos(a) * 1.55, [[.22, 0], [.17, .2], [.15, 2.2], [.24, 2.5]], PS, 7); } o.torno(0, 21.4, Z, [[.72, 0], [.6, .2], [.46, .8], [.3, 1.1], [0, 1.2]], '#8a6a34', 12); f.torno(0, 23.2, Z, [[2.05, 0], [2.15, .2], [2.15, .4], [1.8, .5]], PS, 16); t.torno(0, 23.6, Z, [[1.95, 0], [1.8, .5], [1.3, 1.2], [.6, 1.7], [.4, 2.2], [.42, 2.5], [.1, 3.4], [.03, 4.4]], PIZ, 16); o.bola(0, 27.6, Z, .24, .24, .24, DOR, 8).hueso([0, 27.6, Z], [0, 29.4, Z], .04, .02, DOR, 4).box(.35, 28.7, Z, .9, .34, .04, DOR);
}

/* ---------- el farolero a caballo ---------- */
function farolero(B) {
  const { x, z } = JINETE, f = en(B.pi, x, z, 0), o = en(B.br, x, z, 0, 3.38), C = BRO, L = BRO2;
  f.box(0, .2, 0, 4.5, .4, 2.3, PS3).box(0, .52, 0, 4.2, .26, 2.05, PS2).box(0, 1.8, 0, 3.7, 2.4, 1.62, PS).box(0, 3.06, 0, 4.1, .2, 2, PS2).box(0, 3.24, 0, 3.9, .22, 1.8, PS3); for (const v of [-1, 1]) f.box(0, 1.85, v * .83, 2.7, 1.5, .06, PS2).box(0, 1.85, v * .87, 2.4, 1.2, .04, PS3); for (const v of [-1, 1]) for (let i = -1; i < 2; i++) en(B.or, x, z, 0).torno(i * .72, 1.5, v * .9, [[.15, 0], [.2, .1], [.13, .42], [.06, .56], [0, .66]], DOR, 6);
  // cuerpo, cuello arqueado y cabeza
  o.bola(-.1, 1.62, 0, 1.02, .52, .46, C, 14).bola(.72, 1.7, 0, .5, .56, .45, C, 12).bola(-.86, 1.68, 0, .54, .55, .48, C, 12).hueso([.85, 1.85, 0], [1.38, 2.55, 0], .4, .24, C, 10).hueso([1.34, 2.5, 0], [1.6, 2.78, 0], .25, .19, C, 9).bola(1.62, 2.74, 0, .24, .22, .17, C, 9).hueso([1.66, 2.74, 0], [2.03, 2.36, 0], .18, .11, C, 8).bola(2.04, 2.34, 0, .13, .12, .11, C, 7); for (const s of [-1, 1]) o.hueso([1.54, 2.9, s * .1], [1.52, 3.14, s * .13], .06, .01, C, 5);
  for (let i = 0; i < 8; i++) { const t = i / 7; o.bola(1.42 - t * .72, 2.86 - t * .82, Math.sin(i * 2.1) * .07, .15, .19, .08, L, 6); } o.cinta([[-1.32, 1.9, 0], [-1.6, 1.86, 0], [-1.78, 1.5, .05], [-1.8, 1.05, 0], [-1.72, .7, -.04]], .11, L);
  // patas: una delantera levantada
  const pata = (p, r) => { for (let i = 1; i < p.length; i++) o.hueso(p[i - 1], p[i], r[i - 1], r[i], C, 7).bola(...p[i], r[i] * 1.12, r[i] * 1.12, r[i] * 1.12, C, 6); const e = p[p.length - 1]; o.torno(e[0] + .02, e[1] - .14, e[2], [[.13, 0], [.1, .16], [0, .17]], L, 7); };
  pata([[.8, 1.5, .27], [1.18, 1.14, .27], [.98, .78, .27], [.88, .62, .27]], [.23, .13, .08, .08]); pata([[.72, 1.45, -.27], [.78, .82, -.27], [.76, .2, -.27], [.8, .13, -.27]], [.23, .12, .08, .09]); pata([[-.95, 1.5, .28], [-.72, .95, .28], [-1.05, .5, .28], [-.98, .13, .28]], [.3, .16, .09, .09]); pata([[-1, 1.5, -.28], [-1.02, .95, -.28], [-1.32, .5, -.28], [-1.28, .13, -.28]], [.3, .16, .09, .09]);
  // jinete con capa, gorra y farol en alto
  o.bola(-.05, 2.1, 0, .5, .1, .4, L, 10).torno(-.08, 2.12, 0, [[.3, 0], [.24, .25], [.31, .75], [.27, .95], [.1, 1.06]], C, 10).bola(-.05, 3.4, 0, .19, .24, .18, C, 10).torno(-.05, 3.5, 0, [[.23, 0], [.25, .08], [.17, .2], [0, .24]], L, 10).box(.17, 3.53, 0, .24, .04, .3, L); for (const s of [-1, 1]) o.hueso([0, 2.2, s * .2], [.38, 1.75, s * .48], .17, .13, C, 7).hueso([.38, 1.75, s * .48], [.2, 1.15, s * .5], .13, .08, C, 7).hueso([.2, 1.12, s * .5], [.46, 1.08, s * .5], .08, .06, L, 6);
  o.hueso([0, 3, .27], [.36, 2.62, .34], .11, .09, C, 6).hueso([.36, 2.62, .34], [.72, 2.56, .1], .09, .06, C, 6).cinta([[.72, 2.56, .1], [1.3, 2.5, .14], [1.86, 2.42, .1]], .02, L).hueso([0, 3.02, -.27], [.24, 3.42, -.42], .11, .09, C, 6).hueso([.24, 3.42, -.42], [.42, 3.94, -.42], .09, .06, C, 6);
  { const P = [[-.22, 3.08, 0, .28], [-.52, 2.7, .04, .42], [-.95, 2.3, 0, .56], [-1.32, 2.02, .06, .62]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], e = P[i], n = 4; for (let k = 0; k < n; k++) { const q = (p, k2) => { const u = k2 / n * 2 - 1; return [p[0], p[1] - Math.abs(u) * .24 + Math.cos(k2 * 3.1) * .04, p[2] + u * p[3]]; }; o.quad(q(a, k), q(a, k + 1), q(e, k + 1), q(e, k), L); } } }
  o.hueso([.42, 3.7, -.42], [.42, 4.3, -.42], .03, .03, L, 5).torno(.42, 4.72, -.42, [[.2, 0], [.1, .14], [.03, .24]], L, 6).box(.42, 4.31, -.42, .24, .05, .24, L); en(B.es, x, z, 0, 3.38).torno(.42, 4.33, -.42, [[.09, 0], [.17, .38]], '#ffe7a8', 6);
}

/* ---------- el gato del madroño ---------- */
function gatoMadrono(B) {
  const { x, z } = GATO_M, f = en(B.pi, x, z, 0), o = en(B.br, x, z, 0, 1.6), C = '#544f45', H = '#47603a';
  f.box(0, .18, 0, 3.5, .36, 2.3, PS3).box(0, .85, 0, 3.1, 1.1, 1.9, PS).box(0, 1.5, 0, 3.4, .22, 2.2, PS2);
  o.cinta([[.7, 0, 0], [.62, .8, .05], [.75, 1.5, 0], [.6, 2.3, -.05]], .19, '#6b553a').bola(.62, .8, .05, .195, .195, .195, '#6b553a', 7).bola(.75, 1.5, 0, .2, .2, .2, '#6b553a', 7).cinta([[.75, 1.5, 0], [1.15, 2.1, .15], [1.3, 2.6, .1]], .11, '#6b553a').cinta([[.68, 1.2, 0], [.15, 1.75, .1], [-.05, 2.2, .1]], .1, '#6b553a');
  const n = gfx.low ? 9 : 26; for (let i = 0; i < n; i++) { const a = i * 2.4, r = 1.02 * Math.sqrt((i + .5) / n), h = Math.cos(i * 1.7) * .42; o.bola(.62 + Math.cos(a) * r, 2.95 + h, Math.sin(a) * r * .8, .42, .34, .4, i % 3 ? H : '#577245', 7); if (i % 2) o.bola(.62 + Math.cos(a) * (r + .36), 2.82 + h, Math.sin(a) * (r + .3) * .8, .09, .09, .09, '#b5372c', 6); }
  // gato de pie, estirado hacia las frutas, con la cola en alto
  o.hueso([-.72, .5, 0], [-.3, 1.55, 0], .42, .28, C, 10).bola(-.8, .52, 0, .4, .42, .36, C, 10).bola(-.28, 1.56, 0, .29, .3, .27, C, 9).bola(-.14, 2.06, 0, .33, .3, .37, C, 12).bola(.14, 1.98, 0, .13, .1, .17, '#6b6557', 8).bola(.26, 2.01, 0, .035, .03, .045, '#2a2622', 5); for (const s of [-1, 1]) { o.hueso([-.17, 2.24, s * .2], [-.2, 2.6, s * .29], .15, .01, C, 5).hueso([-.2, 1.62, s * .2], [.24, 1.86, s * .2], .11, .08, C, 7).hueso([.24, 1.86, s * .2], [.5, 1.98 - s * .14, s * .13], .08, .08, C, 7).hueso([-.86, .5, s * .24], [-.62, .1, s * .28], .2, .11, C, 7).bola(-.5, .09, s * .28, .22, .09, .11, C, 7).bola(.14, 2.14, s * .15, .05, .06, .05, '#d9b24a', 6); for (const k of [-1, 0, 1]) o.hueso([.2, 1.97, s * .12], [.2, 1.99 + k * .07, s * .5], .012, .005, '#cfc8b8', 3); } { const Q = [[-1, .36, 0], [-1.42, .42, .05], [-1.6, .8, .05], [-1.55, 1.2, .02], [-1.5, 1.5, 0], [-1.62, 1.78, -.03]]; o.cinta(Q, .085, C); for (const q of Q) o.bola(...q, .088, .088, .088, C, 6); }
}

/* ---------- torre de la radio: escalonada, con linterna y antena ---------- */
function torreRadio(B) {
  const { f, caja, faja } = obra(B, RADIO_T.x, RADIO_T.z, 0), o = en(B.or, RADIO_T.x, RADIO_T.z, 0), g = en(B.es, RADIO_T.x, RADIO_T.z, 0), baja = gfx.low, A = '#d9c9a8', A2 = '#c6b592';
  faja(0, 0, 12, 10, .3, .6, .3, PS3); caja(0, 0, 12, 10, .6, 5.6, 0, 4, PS2, PS3, (i, n) => i > 1 && i < n - 2 ? 4 : 0); faja(0, 0, 12, 10, 5.7, .4, .8);
  for (let i = 0; i < 8; i++) caja(0, 0, 12, 10, 5.9 + i * 3.8, 9.7 + i * 3.8, i ? 2 : 1, 3.4, A, A2); for (const y of [9.7, 32.5]) faja(0, 0, 12, 10, y, .22, .4); faja(0, 0, 12, 10, 36.4, .5, 1, PS);
  for (let i = 0; i < 3; i++) caja(0, 0, 9, 7.6, 36.6 + i * 3.7, 40.3 + i * 3.7, 2, 3, A, A2); faja(0, 0, 9, 7.6, 47.8, .4, .8, PS); for (let i = 0; i < 2; i++) caja(0, 0, 5.6, 5, 48 + i * 3.8, 51.8 + i * 3.8, 3, 2.6, A, A2); faja(0, 0, 5.6, 5, 55.7, .4, .8, PS);
  /* pilastras que suben hasta el escalón, con remate en abanico */
  for (const [W, D, y0, y1] of [[12, 10, 5.9, 36.2], [9, 7.6, 36.6, 47.6]]) for (const s of [-1, 1]) for (const v of [-1, 1]) f.box(s * (W - .35), (y0 + y1) / 2, v * (D - .35), 1, y1 - y0, 1, PS2); for (const s of baja ? [0] : [-1, 0, 1]) f.box(s * 6.9, 21, 10.12, .55, 30, .5, PS2);
  for (const s of [-1, 1]) for (const v of [-1, 1]) { pina(f, s * 11.3, 36.6, v * 9.3, 1.7); pina(f, s * 8.4, 48, v * 7, 1.3); }
  { const n = baja ? 5 : 9; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2.5; o.hueso([Math.sin(a) * .5, 5.9, 10.4], [Math.sin(a) * 2.5, 6 + Math.cos(a) * 2.5, 10.4], .1, .05, DOR, 4); } }
  f.torno(0, 55.8, 0, [[3.4, 0], [3.4, .5], [2.9, .7], [2.9, 1]], PS, 12); g.torno(0, 56.8, 0, [[2.2, 0], [2.4, 1.5], [2.2, 3]], '#8fe6dc', 12); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; f.hueso([Math.sin(a) * 2.55, 56.8, Math.cos(a) * 2.55], [Math.sin(a) * 2.4, 59.8, Math.cos(a) * 2.4], .16, .13, PS2, 5); } o.torno(0, 59.8, 0, [[2.8, 0], [2.4, .5], [1, 1.2], [.4, 1.6], [.3, 2.2]], PIZ, 12);
  o.hueso([0, 61.5, 0], [0, 71, 0], .24, .06, '#b34a3a', 6); for (let i = 0; i < (baja ? 2 : 4); i++) o.torno(0, 63 + i * 1.9, 0, [[1.1 - i * .2, 0], [1.16 - i * .2, .08], [1.1 - i * .2, .16]], '#d8d2c4', 12); en(B.es, RADIO_T.x, RADIO_T.z, 0).bola(0, 71.1, 0, .24, .24, .24, '#ff6a55', 7);
}

/* ---------- la proa: esquina redonda con bandas y torre de rótulos ---------- */
function proa(B) {
  const { f, caja, curva, faja } = obra(B, PROA.x, PROA.z, Math.PI), o = en(B.or, PROA.x, PROA.z, Math.PI), A = '#d3c4ad', A2 = '#c0b098', V = 9, R = 8, n = gfx.low ? 9 : 14, q = 1.72, aro = (y, h, s, col) => f.torno(0, y, V, [[0, 0], [R + s, 0], [R + s, h], [0, h]], col, gfx.low ? 20 : 36);
  faja(0, 0, 11, 9, .3, .6, .3, PS3); caja(0, 0, 11, 9, .6, 5, 0, 3.7, PS2, PS3); curva(0, V, R + .02, -q, q, n >> 1, .4, 5, (i => 4), PS2); aro(5, .5, .65, '#8c3f3a'); faja(0, 0, 11, 9, 5.2, .3, .4);
  for (let i = 0; i < 8; i++) { const y = 5.5 + i * 3.6; caja(0, 0, 11, 9, y, y + 3.6, 2, 3.6, A, A2); curva(0, V, R, -q, q, n, y, y + 3.1, 2, A); aro(y + 3.05, .55, .32, i % 2 ? A : PS); }
  faja(0, 0, 11, 9, 34.4, .5, .8, PS); aro(34.3, .8, .7, PS); f.torno(0, 35.1, V, [[6.6, 0], [6.6, 1.4], [7, 1.5], [7, 1.8], [0, 1.8]], A2, 28);
  // torre de aletas donde van los rótulos
  f.box(0, 40.2, 6, 6, 11.4, 4.8, A).box(0, 46.1, 6, 6.6, .4, 5.4, PS); for (const s of [-1, 1]) f.box(s * 3.2, 41, 6, .5, 13, 5.6, PS2).box(s * 3.9, 39.4, 6, .5, 9.6, 4.6, A2); for (let i = 0; i < 4; i++) f.box(0, 46.6 + i * .7, 6, 5 - i * 1.2, .7, 4 - i, i % 2 ? PS : A); o.hueso([0, 49, 6], [0, 55, 6], .14, .04, '#4a4d50', 6).bola(0, 50, 6, .4, .4, .4, DOR, 8);
}

/* ---------- la rotonda: columnata, cúpula de pizarra y golondrina dorada ---------- */
function rotonda(B) {
  const { f, curva } = obra(B, ROTONDA.x, ROTONDA.z, Math.PI), o = en(B.or, ROTONDA.x, ROTONDA.z, Math.PI), t = en(B.te, ROTONDA.x, ROTONDA.z, Math.PI), baja = gfx.low, T = 6.2832, n = baja ? 10 : 14, aro = (y, r, h, col) => f.torno(0, y, 0, [[0, 0], [r, 0], [r + .12, h * .5], [r, h], [0, h]], col, 32), corona = (m, g) => { for (let i = 0; i < m; i++) { const a = (i + .5) / m * T; g(Math.sin(a), Math.cos(a), a); } };
  aro(0, 7.55, .6, PS3); curva(0, 0, 7.35, 0, T, n, .6, 5.4, 0, PS2); aro(5.3, 7.6, .45, PS); curva(0, 0, 7.2, 0, T, n, 5.7, 10, 1, '#e4d8c2'); aro(9.95, 7.35, .25, PS2); curva(0, 0, 7.2, 0, T, n, 10.2, 14, 2, '#e4d8c2'); aro(13.9, 7.35, .25, PS2); curva(0, 0, 7.2, 0, T, n, 14.1, 17.7, 2, '#e4d8c2'); aro(17.7, 7.7, .3, PS2); aro(18, 8.05, .4, PS);
  if (!baja) corona(n, (s, c) => f.torno(s * 7.3, 5.8, c * 7.3, [[.24, 0], [.17, .2], [.15, 3.6], [.26, 4]], PS, 6));
  /* columnata del ático */
  curva(0, 0, 5.1, 0, T, 10, 18.4, 22.6, 3, '#d2c5ae'); corona(baja ? 8 : 12, (s, c) => { f.torno(s * 6.5, 18.4, c * 6.5, [[.42, 0], [.42, .3], [.3, .4], [.26, 3.6], [.44, 4], [.44, 4.2]], PS, 9); if (!baja) pina(f, s * 6.7, 23.3, c * 6.7, .95); }); aro(22.6, 6.9, .35, PS2); aro(22.95, 7.15, .35, PS);
  t.torno(0, 23.3, 0, [[5.7, 0], [5.75, .7], [5.5, 2], [4.8, 3.5], [3.6, 4.9], [2.2, 5.8], [1.3, 6.1]], PIZ, 24); for (let i = 0; i < (baja ? 6 : 12); i++) { const a = i / (baja ? 6 : 12) * T, s = Math.sin(a), c = Math.cos(a); o.cinta([[5.8, 23.9], [5.56, 25.3], [4.86, 26.8], [3.66, 28.2], [2.26, 29.1]].map(p => [s * p[0], p[1], c * p[0]]), .085, DOR); }
  corona(6, (s, c, a) => { const m = f.m.clone().multiply(new THREE.Matrix4().makeRotationY(a)), g = new THREE.BoxGeometry(1.3, 1.6, 1.2), v = new THREE.BoxGeometry(.75, 1, .06); g.translate(0, 24.7, 5.3); v.translate(0, 24.7, 5.94); B.pi.add(g, PS, m); B.or.add(v, '#26313a', m); });
  f.torno(0, 29.2, 0, [[1.5, 0], [1.5, .3], [1.05, .4], [1.05, 1.9], [1.4, 2.1], [1.4, 2.3], [.3, 2.8]], PS, 12); o.bola(0, 32.5, 0, .62, .62, .62, DOR, 12);
  // golondrina con las alas abiertas
  { const Y = 34, D = '#d8aa48'; o.hueso([0, 33, 0], [0, 33.9, 0], .07, .05, D, 5).hueso([0, Y - .2, -.9], [0, Y + .15, .6], .12, .32, D, 8).bola(0, Y + .3, .85, .26, .24, .3, D, 8).hueso([0, Y + .3, 1.1], [0, Y + .24, 1.42], .08, .01, D, 5); for (const s of [-1, 1]) { o.quad([0, Y + .2, .5], [s * 1.5, Y + 1.25, .1], [s * 1.35, Y + 1, -.45], [0, Y, -.4], D); o.quad([s * 1.5, Y + 1.25, .1], [s * 2.9, Y + 1.3, -1.3], [s * 2.9, Y + 1.3, -1.3], [s * 1.35, Y + 1, -.45], D); o.quad([0, Y - .1, -.7], [s * .3, Y - .15, -.8], [s * .75, Y - .5, -2.1], [s * .6, Y - .5, -2.1], D); } }
}

/* lotes de piezas y sus materiales, compartidos por todos los monumentos de este estilo */
const lotes = () => ({ pi: new Batch(), va: new Batch(), vo: new Batch(), te: new Batch(), or: new Batch(), es: new Batch(), br: new Batch(), me: new Batch(), ve: new Batch() });
let MATS_O = null;
function matsObra() {
  if (MATS_O) return MATS_O; const luz = (m, k) => { lampMats.push([m, k, 1]); return m; }, lam = o => new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, o)), calida = { emissive: lin('#a86c34'), emissiveIntensity: 0 };
  return MATS_O = { pi: luz(lam(Object.assign({ map: groundTex('#f4f0e8', .08, .16), side: THREE.DoubleSide }, calida)), .13), va: luz(lam({ map: laminaVanos(), emissiveMap: laminaVanos(true), emissive: lin('#ffe6c4'), emissiveIntensity: 0 }), .8), vo: lam({ map: laminaVanos() }), te: lam({ side: THREE.DoubleSide }), or: M(std({ vertexColors: true, roughness: .4, metalness: .45, side: THREE.DoubleSide }, 1.1)), es: luz(lam({ emissive: lin('#ffd48a'), emissiveIntensity: 0 }), .75), br: M(std({ vertexColors: true, roughness: .5, metalness: .25, side: THREE.DoubleSide }, .9)), me: lam(), ve: lam() };
}
/* copia de un material de dos caras que solo pinta la de fuera; la luz nocturna sigue a la del original */
const unaCara = m => { if (!m.userData.una) { const u = m.clone(); u.userData = {}; u.side = u.shadowSide = THREE.FrontSide; Object.defineProperty(u, 'emissiveIntensity', { get: () => m.emissiveIntensity, set() {} }); m.userData.una = u; } return m.userData.una; };
const ponObra = (B, entero) => {      // entero: una sola malla por material, para conjuntos pequeños
  const malla = (b, mat, som) => entero ? b.mesh(mat, som) : b.chunks(mat, som, 0);
  const m = matsObra(), r = {}; for (const k in m) { if (!B[k].p.length) continue; const som = !['es', 'or', 'me'].includes(k), doble = m[k].isMeshLambertMaterial && m[k].side === THREE.DoubleSide && !m[k].userData.hi, [maciza, abierta] = doble ? B[k].separa() : [new Batch(), B[k]];
    if (maciza.p.length) city.add(malla(maciza, unaCara(m[k]), som)); if (abierta.p.length) city.add(r[k] = malla(abierta, m[k], som)); } return r;
};
function construyeSol() { const S1 = lotes(), G = lotes(); casaReloj(S1); farolero(S1); gatoMadrono(S1);
  addSolid(JINETE.x - 2.3, JINETE.x + 2.3, JINETE.z - 1.2, JINETE.z + 1.2, 5.4); addSolid(GATO_M.x - 1.8, GATO_M.x + 1.8, GATO_M.z - 1.2, GATO_M.z + 1.2, 4);
  torreRadio(G); proa(G); rotonda(G); ponObra(S1); ponObra(G); }
escucha('luces', (cam, t, dentro, h) => { for (const a of RELOJ.agujas) { const e = a.g.matrix.elements, cerca = Math.hypot(cam.position.x - e[12], cam.position.z - e[14]) < 110; a.g.visible = cerca; if (cerca) a.h.rotation.z = -(a.larga ? h % 1 : h / 12) * 6.28318; } });

const losaEscalera = (m, u0, u1, v0, v1, h) => {
  const p = new THREE.Vector3(u0, 0, v0).applyMatrix4(m), q = new THREE.Vector3(u1, 0, v1).applyMatrix4(m);
  solids.push({ x0: Math.min(p.x, q.x), x1: Math.max(p.x, q.x), z0: Math.min(p.z, q.z), z1: Math.max(p.z, q.z), h, b: 0, r: null, big: false, losa: { h0: h, h1: h } });
};

export { construyeSol, esferaReloj, losaEscalera, lotes, obra, pina, ponObra };
