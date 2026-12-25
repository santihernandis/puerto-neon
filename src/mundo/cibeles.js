/* Plaza de la Cibeles: palacio de piedra clara con torres de pizarra y fuente de la señora de las leonas. Diseño propio: no reproduce los edificios ni las esculturas reales. */
import { enX, enZ } from '../nucleo/plano.js';
import { escucha } from '../nucleo/eventos.js';
import { Batch, M, canvasTex, gfx, groundTex, lampMats, lin, lowSeg, std, waterNormal } from '../motor/gfx.js';
import { city } from './world.js';
import { chorros, en, pilon } from './jardin.js';
const PC = '#d8ccb4', PC2 = '#c2b498', PC3 = '#a99a7e', PIZARRA = '#56616d', PIZARRA2 = '#495460', ORO_V = '#d2a744', MARMOL = '#a89e8c', MARMOL2 = '#8a806d';
const FUENTE_C = { x: 205, z: -70, r: 6.4 }, PALACIO_C = { x: 243, z: -42 };
const HC = Math.PI / 2, CELDAS = 5;

/* ---------- lámina de ventanas: soportal, principal, pareja, saetera y puerta ---------- */
const HUECOS = [      // [x, y, ancho, alto, medio punto] en una casilla de 256, desde arriba
  [[62, 66, 132, 190, 1]], [[78, 62, 100, 166, 0]], [[46, 66, 70, 140, 1], [140, 66, 70, 140, 1]], [[92, 34, 72, 206, 1]], [[50, 30, 156, 226, 1]],
];
function hueco(g, [x, y, w, h, arco], m) { const r = arco ? w / 2 : 0; g.beginPath(); g.moveTo(x - m, y + h + (m ? 4 : 0)); g.lineTo(x - m, y + r); if (arco) g.arc(x + r, y + r, r + m, Math.PI, 0); else { g.lineTo(x - m, y - m); g.lineTo(x + w + m, y - m); } g.lineTo(x + w + m, y + h + (m ? 4 : 0)); g.closePath(); }
const LAMINAS_V = [];
const laminaVanos = luz => LAMINAS_V[luz ? 1 : 0] || (LAMINAS_V[luz ? 1 : 0] = canvasTex(256 * CELDAS, 256, (g, W, H) => {
  g.fillStyle = luz ? '#000' : '#f6f3ec'; g.fillRect(0, 0, W, H);
  if (!luz) { g.strokeStyle = 'rgba(120,105,80,.28)'; g.lineWidth = 2; for (let y = 0; y < H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = (y / 32 % 2) * 32; x < W; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } }
  HUECOS.forEach((l, c) => { g.save(); g.translate(c * 256, 0); for (const q of l) { const [x, y, w, h, a] = q, r = a ? w / 2 : 0;
    if (!luz) { g.fillStyle = '#8b7c62'; hueco(g, q, 17); g.fill(); g.fillStyle = '#fffaf0'; hueco(g, q, 13); g.fill(); g.fillStyle = '#6d6350'; hueco(g, q, 3); g.fill(); }
    hueco(g, q, 0); g.save(); g.clip(); const d = g.createLinearGradient(0, y, 0, y + h); if (luz) { d.addColorStop(0, '#ffd79a'); d.addColorStop(1, '#d98a3a'); } else { d.addColorStop(0, '#5a7386'); d.addColorStop(.5, '#24323d'); d.addColorStop(1, '#141c23'); } g.fillStyle = d; g.fillRect(x, y, w, h);
    g.fillStyle = luz ? '#000' : c === 4 ? '#5b4028' : '#e9e2d2'; const n = c === 0 || c === 4 ? 3 : 2; for (let i = 1; i < n; i++) g.fillRect(x + w * i / n - 3, y, 6, h); for (let k = y + r; k < y + h; k += 46) g.fillRect(x, k - 2.5, w, 5); if (c === 4) { g.fillRect(x, y + 98, w, h); if (!luz) { g.strokeStyle = '#c9a045'; g.lineWidth = 3; for (let i = 0; i < 3; i++) g.strokeRect(x + 9 + i * 52, y + 110, 34, 104); } } g.restore();
    if (!luz && c && c < 3) { g.fillStyle = '#fffaf0'; g.fillRect(x - 18, y + h, w + 36, 11); g.fillStyle = 'rgba(90,75,50,.5)'; g.fillRect(x - 18, y + h + 11, w + 36, 5); }
    if (!luz && c === 1) { g.fillStyle = '#8b7c62'; g.beginPath(); g.moveTo(x - 24, y - 18); g.lineTo(x + w / 2, y - 52); g.lineTo(x + w + 24, y - 18); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(x - 14, y - 21); g.lineTo(x + w / 2, y - 45); g.lineTo(x + w + 14, y - 21); g.fill(); } } g.restore(); });
}, true));

/* ---------- palacio ---------- */
function palacio(B) {
  const { x, z } = PALACIO_C, f = en(B.pi, x, z, Math.PI), t = en(B.te, x, z, Math.PI), w = en(B.va, x, z, Math.PI), o = en(B.or, x, z, Math.PI), me = en(B.me, x, z, Math.PI), baja = gfx.low;
  // un paño de pared entre dos puntos, con sus ventanas; tono: algo más oscuro en los costados
  const pano = (a, e, y0, y1, c, ancho, col) => { const L = Math.hypot(e[0] - a[0], e[1] - a[1]), n = Math.max(1, Math.round(L / ancho)), P = i => [a[0] + (e[0] - a[0]) * i / n, a[1] + (e[1] - a[1]) * i / n]; for (let i = 0; i < n; i++) { const p = P(i), q = P(i + 1), k = typeof c === 'function' ? c(i, n) : c; w.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], col || '#e4dccb', [[(k + .004) / CELDAS, 0], [(k + .996) / CELDAS, 0], [(k + .996) / CELDAS, 1], [(k + .004) / CELDAS, 1]]); } };
  const anillo = (X, Z, W, D) => [[X - W, Z + D], [X + W, Z + D], [X + W, Z - D], [X - W, Z - D]], caja = (X, Z, W, D, y0, y1, c, ancho, delante) => { const r = anillo(X, Z, W, D); for (let k = 0; k < 4; k++) pano(r[k], r[(k + 1) % 4], y0, y1, k === 0 && delante ? delante : c, ancho, k % 2 ? '#d6cdbd' : '#e4dccb'); };
  const faja = (X, Z, W, D, y, h, s, col) => f.box(X, y, Z, W * 2 + s, h, D * 2 + s, col || PC2), cornisa = (X, Z, W, D, y) => { faja(X, Z, W, D, y - .28, .22, .3, PC3); faja(X, Z, W, D, y, .34, .9, PC); };
  const pinaculo = (X, y, Z, k) => f.torno(X, y, Z, [[.3 * k, 0], [.3 * k, .5 * k], [.2 * k, .6 * k], [.26 * k, .85 * k], [.12 * k, 1.2 * k], [.02, 2.3 * k]], PC, 6);
  const capirote = (X, y, Z, r, h, s) => { t.torno(X, y, Z, [[r * 1.12, 0], [r * 1.02, h * .06], [r * .8, h * .24], [r * .5, h * .52], [r * .2, h * .84], [.03, h]], PIZARRA, s); o.hueso([X, y + h - .1, Z], [X, y + h + 1, Z], .05, .02, ORO_V, 5).bola(X, y + h + .25, Z, .17, .17, .17, ORO_V, 7); };
  const antepecho = (a, e, y) => { const L = Math.hypot(e[0] - a[0], e[1] - a[1]), ux = Math.abs(e[0] - a[0]) > .1, X = (a[0] + e[0]) / 2, Z = (a[1] + e[1]) / 2; f.box(X, y + .95, Z, ux ? L : .34, .16, ux ? .34 : L, PC); if (baja) { f.box(X, y + .45, Z, ux ? L : .12, .85, ux ? .12 : L, PC2); return; } const n = Math.round(L / .7); for (let i = 0; i <= n; i++) me.torno(a[0] + (e[0] - a[0]) * i / n, y, a[1] + (e[1] - a[1]) * i / n, [[.1, 0], [.13, .3], [.06, .62], [.1, .9]], PC2, 4); };
  /* cuerpo principal: soportal, planta noble y ático */
  const W = 17.1, D = 14.1; faja(0, 0, W, D, .35, .7, .5, PC3); caja(0, 0, W, D, .7, 5.3, 0, 3.8); faja(0, 0, W, D, 5.3, .3, .44); caja(0, 0, W, D, 5.45, 9.7, 1, 3.4); faja(0, 0, W, D, 9.7, .24, .36); caja(0, 0, W, D, 9.8, 13, 2, 3.4); cornisa(0, 0, W, D, 13.15); f.box(0, 13.4, 0, W * 2 - .4, .1, D * 2 - .4, '#a9a294');
  for (const s of [-1, 1]) { antepecho([s * 8.4, D + .1], [s * 11.6, D + .1], 13.32); antepecho([s * (W + .1), 8.4], [s * (W + .1), -8.4], 13.32); } antepecho([-11.6, -D - .1], [11.6, -D - .1], 13.32);
  /* pabellones de las esquinas */
  for (const s of [-1, 1]) for (const v of [-1, 1]) { const X = s * 14.7, Z = v * 11.7, R = 3.25; faja(X, Z, R, R, .4, .8, .4, PC3); caja(X, Z, R, R, .8, 5.3, 0, 6.5); faja(X, Z, R, R, 5.3, .32, .5); caja(X, Z, R, R, 5.45, 9.7, 1, 3.25); faja(X, Z, R, R, 9.7, .24, .4); caja(X, Z, R, R, 9.8, 13.2, 2, 6.5); faja(X, Z, R, R, 13.3, .3, .5); caja(X, Z, R, R, 13.4, 16.4, 2, 3.25); cornisa(X, Z, R, R, 16.6);
    const g = new THREE.ConeGeometry(4.55, 4.6, 4, baja ? 1 : 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 4.6 + .5, k = 1 - .3 * Math.sin(Math.min(1, y) * Math.PI); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.rotateY(Math.PI / 4); g.computeVertexNormals(); g.translate(X, 19.05, Z); B.te.add(g, PIZARRA2, t.m); o.hueso([X, 21.2, Z], [X, 22.6, Z], .05, .02, ORO_V, 5).bola(X, 21.5, Z, .2, .2, .2, ORO_V, 7); for (const a of [-1, 1]) for (const e of [-1, 1]) pinaculo(X + a * 3.2, 16.75, Z + e * 3.2, .85); }
  /* pilastras de la fachada: solo de cerca se echan de menos */
  if (!baja) for (const [y0, y1, r] of [[.7, 5.2, .24], [5.45, 9.6, .19], [9.8, 12.8, .16]]) { for (let i = 0; i <= 9; i++) { const X = -W + W * 2 * i / 9; if (Math.abs(X) < 7 || Math.abs(X) > 11.6) continue; f.box(X, (y0 + y1) / 2, D + .05, r * 2, y1 - y0, .3, PC); } for (let i = 1; i < 8; i++) { const Z = -D + D * 2 * i / 8; if (Math.abs(Z) > 8.4) continue; for (const s of [-1, 1]) f.box(s * (W + .05), (y0 + y1) / 2, Z, .3, y1 - y0, r * 2, PC); } }
  /* cuerpo central, adelantado: tres puertas, columnas y frontón */
  const Q = 6.6, Zc = 4.4, Dc = 10.2, fr = Zc + Dc; faja(0, Zc, Q, Dc, .35, .7, .3, PC3); caja(0, Zc, Q, Dc, .7, 5.9, 0, 4.4, 4); faja(0, Zc, Q, Dc, 5.95, .34, .7); caja(0, Zc, Q, Dc, 6.1, 11.2, 1, 3.3); faja(0, Zc, Q, Dc, 11.25, .3, .5); caja(0, Zc, Q, Dc, 11.4, 15.2, 2, 3.3); cornisa(0, Zc, Q, Dc, 15.45); f.box(0, 15.7, Zc, Q * 2 - .4, .1, Dc * 2 - .4, '#a9a294');
  for (const y of [.12, .24, .36]) f.box(0, y / 2, fr + 1.05 - y * 2.2, 13.6 - y * 3, y, 1.3, PC2);
  for (const X of [-6.3, -2.2, 2.2, 6.3]) f.torno(X, .5, fr + .22, [[.44, 0], [.44, .3], [.34, .42], [.32, 4.3], [.36, 4.4], [.5, 4.75], [.5, 5.3]], PC, 12).torno(X, 6.1, fr + .16, [[.32, 0], [.32, .3], [.22, .4], [.2, 4.2], [.36, 4.75], [.36, 5]], PC, 10);
  for (const X of [-4.25, 0, 4.25]) { f.box(X, 6.15, fr + .6, 3.2, .18, 1.1, PC); if (!baja) for (let i = 0; i <= 8; i++) o.hueso([X - 1.45 + i * .3625, 6.2, fr + 1.05], [X - 1.45 + i * .3625, 7.1, fr + 1.05], .022, .022, '#2a2f33', 4); o.hueso([X - 1.5, 7.12, fr + 1.05], [X + 1.5, 7.12, fr + 1.05], .04, .04, '#2a2f33', 4); }
  antepecho([-5.4, fr], [5.4, fr], 15.62); for (const s of [-1, 1]) antepecho([s * Q, fr - 1], [s * Q, -4.6], 15.62);
  /* garitas redondas en las esquinas del cuerpo central */
  for (const s of [-1, 1]) { const X = s * 6.3, Z = fr - .3; f.torno(X, 11.3, Z, [[.1, 0], [1, 1], [1.18, 1.2], [1.18, 1.5], [1.05, 1.6], [1.05, 7.6], [1.3, 7.8], [1.3, 8.15]], PC, 14); for (let i = 0; i < 5; i++) { const a = (i - 2) * .75, c = Math.sin(a), e = Math.cos(a), P = (k, y) => [X + c * 1.08 + e * k * .32, y, Z + e * 1.08 - c * k * .32]; w.quad(P(-1, 14.6), P(1, 14.6), P(1, 18), P(-1, 18), '#e4dccb', [[3.34 / CELDAS, .06], [3.66 / CELDAS, .06], [3.66 / CELDAS, .88], [3.34 / CELDAS, .88]]); } capirote(X, 19.4, Z, 1.3, 4.6, 14); }
  /* torre octogonal */
  const T = 2.4, R = 4.5, oct = (r, i) => { const a = (i + .5) * Math.PI / 4; return [Math.sin(a) * r, T + Math.cos(a) * r]; }, ocho = (r, y0, y1, c) => { for (let i = 0; i < 8; i++) pano(oct(r, i - 1), oct(r, i), y0, y1, c, 9, i % 2 ? '#d6cdbd' : '#e4dccb'); }, plato = (r, y, h, col) => { const g = new THREE.CylinderGeometry(r, r, h, 8); g.rotateY(Math.PI / 8); g.translate(0, y, T); B.pi.add(g, col, f.m); };
  plato(R + .7, 16.1, .9, PC2); ocho(R, 16.4, 21, 3); plato(R + .3, 21.1, .4, PC); ocho(R, 21.2, 25.4, 2); plato(R + .3, 25.5, .3, PC2); plato(R + .75, 25.85, .45, PC); ocho(R - .9, 26, 30, 3); plato(R - .4, 30.1, .5, PC);
  for (let i = 0; i < 8; i++) { const p = oct(R + .35, i); pinaculo(p[0], 26, p[1], 1.25); if (!baja) { const q = oct(R + .02, i); f.box(q[0], 20.8, q[1], .4, 9, .4, PC); } }
  t.torno(0, 30.3, T, [[3.95, 0], [3.8, .5], [3.55, 1.5], [2.9, 2.7], [1.9, 3.6], [1.3, 4], [1.25, 4.3]], PIZARRA, 16); f.torno(0, 34.5, T, [[1.3, 0], [1.3, .3], [.95, .4], [.95, 2.2], [1.25, 2.4], [1.25, 2.6]], PC, 8); capirote(0, 37, T, 1.2, 3, 10);
  if (!baja) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8, c = Math.sin(a), s = Math.cos(a); t.cinta([[c * 4, 30.4, T + s * 4], [c * 3.62, 31.8, T + s * 3.62], [c * 2.96, 33, T + s * 2.96], [c * 1.96, 33.92, T + s * 1.96]], .09, '#6d7884'); }
  /* sol dorado: el emblema de la casa */
  const ys = 23.3, zs = T + R * Math.cos(Math.PI / 8) + .12; { const g = new THREE.CylinderGeometry(1.35, 1.35, .16, lowSeg(26)); g.rotateX(HC); g.translate(0, ys, zs); B.pi.add(g, PC2, f.m); } o.bola(0, ys, zs + .1, .62, .62, .16, ORO_V, 14); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, c = Math.sin(a), s = Math.cos(a), l = i % 2 ? 1 : 1.24; o.hueso([c * .68, ys + s * .68, zs + .12], [c * l, ys + s * l, zs + .12], .09, .015, ORO_V, 4); }
}

/* ---------- fuente ---------- */
function leona(e, x, z, paso) {      // de pie, tirando del carro; mira hacia +z
  const C = MARMOL, q = (a, h, v) => [x + a, h, z + v]; e.bola(x, 1.02, z - .1, .36, .4, .95, C, 12).bola(x, 1.12, z + .62, .4, .46, .46, C, 12).bola(x, 1.02, z - .82, .39, .43, .42, C, 11).hueso(q(0, 1.25, .75), q(0, 1.66, 1.16), .32, .25, C, 9).bola(x, 1.79, z + 1.24, .25, .23, .28, C, 12).bola(x, 1.83, z + 1.44, .1, .09, .2, C, 9).bola(x, 1.7, z + 1.55, .145, .1, .15, C, 10).bola(x, 1.6, z + 1.5, .1, .06, .14, MARMOL2, 8).bola(x, 1.78, z + 1.69, .062, .04, .04, '#6f6552', 6).bola(x, 1.62, z + 1.1, .3, .26, .2, MARMOL2, 11);
  for (const s of [-1, 1]) { e.bola(x + s * .2, 1.97, z + 1.12, .09, .1, .045, C, 8).bola(x + s * .115, 1.85, z + 1.46, .04, .022, .03, '#5f5645', 6).bola(x + s * .17, 1.72, z + 1.36, .1, .1, .12, C, 8); const d = s * paso; e.hueso(q(s * .22, 1, .66), q(s * .23, .52, .72 + d * .3), .18, .11, C, 8).hueso(q(s * .23, .52, .72 + d * .3), q(s * .23, .1, .64 + d * .42), .1, .08, C, 7).bola(x + s * .23, .08, z + .74 + d * .42, .13, .09, .19, C, 8); e.hueso(q(s * .24, .98, -.84), q(s * .26, .56, -.66 - d * .22), .22, .13, C, 8).hueso(q(s * .26, .56, -.66 - d * .22), q(s * .25, .24, -.98 - d * .3), .12, .08, C, 7).hueso(q(s * .25, .24, -.98 - d * .3), q(s * .25, .08, -.86 - d * .3), .08, .08, C, 6).bola(x + s * .25, .08, z - .76 - d * .3, .12, .085, .18, C, 8); }
  const cola = []; for (let i = 0; i <= 6; i++) { const t = i / 6; cola.push(q(Math.sin(t * 3) * .16, 1.1 - t * .75 + Math.pow(t, 3) * .35, -1.18 - Math.sin(t * 2.4) * .38)); } e.cinta(cola, .05, C); e.bola(cola[6][0], cola[6][1], cola[6][2], .09, .12, .09, MARMOL2, 6); e.cinta([[x - .3, 1.1, z + .95], [x - .2, .86, z + 1.05], [x + .2, .86, z + 1.05], [x + .3, 1.1, z + .95]], .05, ORO_V);
}
function senora(e, y, z) {      // sentada, con corona de torres, una llave en la mano y un farol en la otra
  const C = MARMOL, D = MARMOL2, baja = gfx.low, p = (a, h, v) => [a, y + h, z + v]; e.box(0, y + .3, z - .2, 1.3, .6, 1, D).box(0, y + 1.1, z - .66, 1.35, 1.9, .2, D); for (const s of [-1, 1]) e.box(s * .62, y + .72, z - .15, .16, .3, .95, D).bola(s * .62, y + .92, z + .34, .13, .13, .13, D, 8);
  // piernas y falda con pliegues que cae hasta los pies
  for (const s of [-1, 1]) e.hueso(p(s * .2, .78, -.2), p(s * .26, .84, .52), .25, .22, C, 10).hueso(p(s * .26, .84, .52), p(s * .24, .1, .66), .21, .2, C, 10).bola(s * .24, y + .06, z + .84, .1, .07, .19, C, 7); e.bola(0, y + .66, z + .18, .5, .2, .5, C, 11);
  const n = baja ? 4 : 13; for (let i = 0; i < n; i++) { const u = (i + .5) / n - .5; e.hueso(p(u * .8, .92, .5), p(u * 1.05, .06, .74 + (i % 2) * .08), .055, .085, i % 2 ? D : C, 5); }
  // torso, cuello y cabeza
  e.hueso(p(0, .72, -.24), p(0, 1.18, -.2), .33, .25, C, 12).hueso(p(0, 1.14, -.2), p(0, 1.6, -.17), .25, .34, C, 12).bola(0, y + 1.62, z - .18, .42, .17, .22, C, 12).bola(0, y + 1.46, z - .02, .28, .15, .16, C, 10).hueso(p(0, 1.66, -.16), p(0, 1.92, -.12), .11, .095, C, 9).bola(0, y + 2.08, z - .08, .17, .22, .19, C, 13).bola(0, y + 2.05, z + .1, .03, .045, .035, C, 6).bola(0, y + 2.12, z - .16, .215, .22, .2, D, 11).bola(0, y + 1.92, z - .3, .14, .16, .12, D, 8);
  if (!baja) for (const s of [-1, 1]) e.bola(s * .065, y + 2.1, z + .09, .024, .014, .012, '#8d8069', 5).cinta([p(s * .19, 2.05, -.08), p(s * .24, 1.85, -.06), p(s * .2, 1.66, .05)], .05, D);
  e.torno(0, y + 2.22, z - .12, [[.2, 0], [.215, .05], [.2, .08], [.21, .24], [0, .24]], D, 10); for (let i = 0; i < (baja ? 4 : 6); i++) { const a = i / (baja ? 4 : 6) * 6.283; e.box(Math.sin(a) * .185, y + 2.52, z - .12 + Math.cos(a) * .185, .09, .16, .09, D); }
  // brazo de la llave, adelantado, y brazo del farol, en alto
  e.hueso(p(.38, 1.6, -.17), p(.6, 1.22, .05), .115, .09, C, 8).hueso(p(.6, 1.22, .05), p(.5, 1.12, .48), .088, .06, C, 8).bola(.5, y + 1.12, z + .54, .07, .07, .09, C, 7).hueso(p(.5, .62, .56), p(.5, 1.55, .56), .03, .03, ORO_V, 6).box(.58, y + .7, z + .56, .15, .06, .05, ORO_V).box(.57, y + .84, z + .56, .12, .05, .05, ORO_V); { const g = new THREE.TorusGeometry(.12, .028, lowSeg(6), lowSeg(14)); g.translate(.5, y + 1.67, z + .56); e.b.add(g, ORO_V, e.m); }
  e.hueso(p(-.38, 1.6, -.17), p(-.72, 1.72, .02), .115, .09, C, 8).hueso(p(-.72, 1.72, .02), p(-.8, 2.2, .16), .088, .06, C, 8).bola(-.8, y + 2.26, z + .17, .07, .08, .07, C, 7).hueso(p(-.8, 2.28, .17), p(-.8, 2.45, .17), .02, .02, ORO_V, 5).torno(-.8, y + 2.43, z + .17, [[.05, 0], [.13, .06], [.1, .08], [.13, .36], [.17, .38], [.03, .54], [.02, .62]], ORO_V, 6);
  // manto que cae por detrás del hombro
  const T = (u, v) => [-.44 + u * .88, y + 1.68 - v * 1.1, z - .3 - Math.sin(u * 3.14) * .1 - v * .5 - (Math.floor(u * 8 + .5) % 2) * .06 * v], a = baja ? 3 : 8; for (let i = 0; i < a; i++) e.quad(T((i + 1) / a, 0), T(i / a, 0), T(i / a, 1), T((i + 1) / a, 1), i % 2 ? D : C);
}
function fuente(B) {
  const { x, z } = FUENTE_C, baja = gfx.low, f = pilon(B, x, z, FUENTE_C.r - .5, 30, () => 0), L = [];
  for (const [r, y] of [[FUENTE_C.r - .82, .47], [3.16, 1.13]]) { const g = new THREE.CircleGeometry(r, lowSeg(28)); g.rotateX(-HC); g.translate(x, y, z); B.pi.add(g, '#2f5f66'); }
  // peñasco y taza alta de la que rebosa el agua
  f.torno(0, .3, 0, [[3.7, 0], [3.7, .3], [3.45, .42], [3.35, .7], [3.55, .84], [3.55, .98], [3.2, .98], [3.15, .8], [0, .8]], PC2, 26); { const g = new THREE.CircleGeometry(3.2, lowSeg(26)); g.rotateX(-HC); g.translate(x, 1.2, z); B.ag.add(g, '#ffffff'); }
  const e = en(B.es, x, z, Math.PI, 1.08, 1.04); e.b = B.es; e.box(0, .2, -.35, 2.7, .4, 4.9, MARMOL2).box(0, .46, -.35, 2.5, .14, 4.7, PC3);
  /* carro: caja en forma de concha y dos ruedas de ocho radios */
  const yc = 1.12, zc = -1.55; e.box(0, yc + .02, zc, 1.75, .2, 1.95, MARMOL2).box(0, yc + .16, zc, 1.55, .1, 1.8, ORO_V).hueso([0, yc, zc + .9], [0, 1.34, 1.35], .08, .06, ORO_V, 7).hueso([-.85, 1.36, 1.02], [.85, 1.36, 1.02], .06, .06, ORO_V, 7);
  const nc = baja ? 6 : 13, C = (u, v) => { const a = (u - .5) * 2.9; return [Math.sin(a) * (.86 + v * .22), yc + .1 + v * (.75 + .55 * Math.cos(a)), zc + .15 - Math.cos(a) * (.98 + v * .28)]; }; for (let i = 0; i < nc; i++) { const u = i / nc, v = (i + 1) / nc; for (let j = 0; j < 3; j++) e.quad(C(v, j / 3), C(u, j / 3), C(u, (j + 1) / 3), C(v, (j + 1) / 3), i % 2 ? MARMOL : MARMOL2); } if (!baja) for (let i = 0; i <= nc; i++) { const c = C(i / nc, 1); e.bola(c[0], c[1], c[2], .075, .075, .075, ORO_V, 6); }
  for (const s of [-1, 1]) { const X = s * 1.06, R = .72, Y = .53 + R; const g = new THREE.TorusGeometry(R, .09, lowSeg(8), lowSeg(26)); g.rotateY(HC); g.translate(X, Y, zc); B.es.add(g, MARMOL, e.m); e.hueso([X - .12, Y, zc], [X + .12, Y, zc], .16, .16, ORO_V, 10); for (let i = 0; i < (baja ? 4 : 8); i++) { const a = i * Math.PI / 4; e.hueso([X, Y, zc], [X, Y + Math.cos(a) * R, zc + Math.sin(a) * R], .055, .04, MARMOL, 6); } }
  const l = en(B.es, x, z, Math.PI, 1.08 + .53 * 1.04, 1.04); l.b = B.es; leona(l, -.58, .72, .5); leona(l, .58, .72, -.5); senora(e, yc + .2, zc + .02);
  /* agua: arcos desde el borde, chorro de cada leona y abanico detrás del carro */
  for (let i = 0; i < 14; i++) { const a = (i + .5) / 14 * 6.283, c = Math.cos(a), s = Math.sin(a); L.push([[c * 5.5, .75, s * 5.5], [-c * 1.95, 5.1, -s * 1.95], 1.02, 34, .2]); }
  for (const s of [-1, 1]) L.push([[s * .6, 3.3, -2.5], [s * .3, .7, -2.4], .78, 40, .14]); for (let i = 0; i < 5; i++) { const u = (i - 2) * .55; L.push([[u * .4, 1.3, 2.7], [u, 7.4 - Math.abs(u) * 1.5, .5], 1.5 - Math.abs(u) * .28, 46, .3]); }
  for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, c = Math.cos(a), s = Math.sin(a); L.push([[c * 3.5, 1.24, s * 3.5], [c * .5, 0, s * .5], .36, 12, .14]); }
  /* flores entre el pilón y el bordillo */
  const n = baja ? 40 : 130; for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = 6.82 + (i * 7 % 5 - 2) * .1, k = baja ? 1.7 : .8 + i * 3 % 4 * .12; if (!baja || i % 2) B.fl.ball(x + Math.cos(a) * r, .1, z + Math.sin(a) * r, .13 * k, .13 * k, .13 * k, '#3f6b30', 5); B.fl.ball(x + Math.cos(a + .012) * r, .13 + .1 * k, z + Math.sin(a + .012) * r, .075 * k, .05 * k, .075 * k, ['#b8303f', '#b8303f', '#c98f2a', '#cfc6b4'][(i / 8 | 0) % 4], 4); }
  return chorros(city, x, z, L, 8);
}

const CIBELES = { gotas: null, menudo: [], balaustres: [] };
function construyeCibeles() {
  const B = { pi: new Batch(), me: new Batch(), va: new Batch(), te: new Batch(), or: new Batch(), es: new Batch(), ag: new Batch(), fl: new Batch() }; palacio(B); CIBELES.gotas = fuente(B);
  const mapa = groundTex('#f4f0e8', .08, .16), noche = (m, k) => { lampMats.push([m, k, 1]); return m; }, pon = (b, m, som, orden) => { const g = b.chunks(M(m), som, orden || 0); city.add(g); return g; };
  pon(B.pi, noche(new THREE.MeshLambertMaterial({ map: mapa, vertexColors: true, emissive: lin('#a86c34'), emissiveIntensity: 0 }), .2), true);
  if (B.me.p.length) for (const m of pon(B.me, new THREE.MeshLambertMaterial({ vertexColors: true }), false).children) CIBELES.balaustres.push(m);      // de lejos, el pasamanos basta
  pon(B.va, noche(new THREE.MeshLambertMaterial({ map: laminaVanos(), emissiveMap: laminaVanos(true), vertexColors: true, emissive: lin('#ffe6c4'), emissiveIntensity: 0 }), .8), true);
  pon(B.te, std({ vertexColors: true, roughness: .5, metalness: .15, side: THREE.DoubleSide }, .9), true); pon(B.or, std({ vertexColors: true, roughness: .35, metalness: .6 }, 1.3), false);
  pon(B.es, noche(std({ vertexColors: true, roughness: .6, side: THREE.DoubleSide, emissive: lin('#b57a40'), emissiveIntensity: 0 }, .8), .26), true); pon(B.ag, std({ color: lin('#17424a'), roughness: .16, metalness: 0, normalMap: gfx.flat ? null : waterNormal, transparent: true, opacity: .8 }, .55), false, 2); CIBELES.menudo = pon(B.fl, new THREE.MeshLambertMaterial({ vertexColors: true }), false).children;
}
escucha('luces', cam => { if (!CIBELES.gotas) return; const d = Math.hypot(cam.position.x - enX(FUENTE_C.x), cam.position.z - enZ(FUENTE_C.z)); CIBELES.gotas.visible = d < (gfx.low ? 60 : 130); for (const m of CIBELES.menudo) m.visible = d < (gfx.low ? 50 : 70); for (const m of CIBELES.balaustres) m.visible = d < 90; });

export { CELDAS, construyeCibeles, laminaVanos };
