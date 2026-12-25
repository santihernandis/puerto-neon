/* Plaza porticada con mural y mercado de hierro. Diseños propios inspirados en la zona: el mural, la estatua y las fachadas son inventados. */
import { escucha } from '../nucleo/eventos.js';
import { Batch, canvasTex, gfx, lampMats, lin } from '../motor/gfx.js';
import { city } from './world.js';
import { en } from './jardin.js';
import { lotes, obra, pina, ponObra } from './sol.js';
import { figuraOficio } from './palacio_real.js';
const PLAZA_M = { x: -74, z: 50, U: 22.8, V: 15.6 }, MERCADO_M = { x: -131, z: 48 }, MAYOR = { menudo: [] };
const RO = '#c8745a', RO2 = '#b4634b', PG = '#cdc3b0', PG2 = '#b3a893', PG3 = '#8f8677', PZM = '#505d6b', PZM2 = '#465260', HI = '#22282a', VE = '#24493c', ORM = '#cfa040';

/* mural inventado: tejados y gatos bajo un cielo con sol, luna y estrellas; con luz = solo las ventanas */
const laminaMural = luz => canvasTex(1032, 336, (g, W, H) => {
  g.fillStyle = luz ? '#000' : '#2f5f6e'; g.fillRect(0, 0, W, H);
  if (!luz) {
    const d = g.createLinearGradient(0, 0, W, 0); d.addColorStop(0, '#d9925a'); d.addColorStop(.45, '#c9a878'); d.addColorStop(1, '#2d4f6e'); g.fillStyle = d; g.fillRect(0, 0, W, H);
    g.fillStyle = '#e7bd55'; g.beginPath(); g.arc(172, 92, 32, 0, 7); g.fill(); g.strokeStyle = '#e7bd55'; g.lineWidth = 6; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 45 : 53; g.beginPath(); g.moveTo(172 + Math.cos(a) * 38, 92 + Math.sin(a) * 38); g.lineTo(172 + Math.cos(a) * r, 92 + Math.sin(a) * r); g.stroke(); }
    g.fillStyle = '#efe6cf'; g.beginPath(); g.arc(860, 92, 42, 0, 7); g.fill(); g.fillStyle = '#3f5a6c'; g.beginPath(); g.arc(878, 82, 36, 0, 7); g.fill(); g.fillStyle = '#efe6cf'; for (let i = 0; i < 34; i++) { const x = 560 + i * 97 % 450, y = 24 + i * 61 % 150, r = 3 + i % 4 * 1.5; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = k % 2 ? r * .4 : r * 1.7; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
    ['#8d4a3c', '#a65f45', '#6e3f3a'].forEach((c, j) => { g.fillStyle = c; for (let i = -1; i < 9; i++) { const x = i * 132 + j * 47, y = 246 + j * 30 + (i * 37 + j * 23) % 26; g.beginPath(); g.moveTo(x, H); g.lineTo(x, y); g.lineTo(x + 66, y - 36); g.lineTo(x + 132, y); g.lineTo(x + 132, H); g.fill(); } });
    g.fillStyle = '#231f26'; for (const [x, y, s] of [[344, 226, 1.25], [688, 214, -1.25], [860, 232, 1.25], [172, 236, -1.25]]) { g.save(); g.translate(x, y); g.scale(s, 1.25); g.beginPath(); g.ellipse(0, -16, 17, 24, 0, 0, 7); g.fill(); g.beginPath(); g.arc(8, -46, 13, 0, 7); g.fill(); g.beginPath(); g.moveTo(-3, -52); g.lineTo(-2, -70); g.lineTo(7, -58); g.lineTo(16, -70); g.lineTo(19, -50); g.fill(); g.strokeStyle = '#231f26'; g.lineWidth = 7; g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(-44, -6, -34, -40); g.stroke(); g.restore(); }
    g.strokeStyle = '#efe0bd'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); g.lineWidth = 3; g.strokeRect(22, 22, W - 44, H - 44);
  }
  for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { const x = 56 + i * 172, y = 40 + j * 158, w = 60, h = 98; if (!luz) { g.fillStyle = '#efe6d3'; g.fillRect(x - 11, y - 11, w + 22, h + 18); g.fillStyle = '#8f8370'; g.fillRect(x - 15, y + h + 7, w + 30, 8); } const d = g.createLinearGradient(0, y, 0, y + h); luz ? (d.addColorStop(0, '#ffd79a'), d.addColorStop(1, '#d98a3a')) : (d.addColorStop(0, '#55707f'), d.addColorStop(1, '#17212a')); g.fillStyle = luz && (i * 3 + j * 5) % 4 === 0 ? '#000' : d; g.fillRect(x, y, w, h); g.fillStyle = luz ? '#000' : '#efe6d3'; g.fillRect(x + w / 2 - 3, y, 6, h); g.fillRect(x, y + h * .4, w, 5); }
}, true);

/* muro calado: rectángulo de a a e, con arcos [centro, ancho, arranque] */
function calado(b, m, P, L, alto, arcos, col, grueso) {
  const s = new THREE.Shape(); s.moveTo(0, 0); for (const [c, w, y] of arcos) { s.lineTo(c - w / 2, 0); s.lineTo(c - w / 2, y); s.absarc(c, y, w / 2, Math.PI, 0, true); s.lineTo(c + w / 2, 0); } s.lineTo(L, 0); s.lineTo(L, alto); s.lineTo(0, alto); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: grueso, bevelEnabled: false, curveSegments: gfx.low ? 4 : 9 }), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * .25, u.getY(i) * .25); g.translate(0, 0, -grueso); g.applyMatrix4(new THREE.Matrix4().makeRotationY(P[2]).setPosition(P[0], 0, P[1])); b.add(g, col, m);
}

/* ---------- plaza ---------- */
function plazaPorticada(B, tiendas) {
  const { x, z, U, V } = PLAZA_M, { f, pano, caja, faja } = obra(B, x, z, 0), t = en(B.te, x, z, 0), o = en(B.or, x, z, 0), me = en(B.me, x, z, 0), es = en(B.es, x, z, 0), baja = gfx.low, Y1 = 4.6, PISOS = [[4.75, 8.2, 1], [8.2, 11.6, 1], [11.6, 14.6, 2]];
  /* las cuatro caras interiores: origen, final, giro y si llevan paso en el centro */
  const CARAS = [[[-U, -V], [U, -V], 0, 1], [[U, V], [-U, V], Math.PI, 1], [[-U, V], [-U, -V], Math.PI / 2, 0], [[U, -V], [U, V], -Math.PI / 2, 0]];
  for (const [a, e, g, paso] of CARAS) {
    const L = Math.hypot(e[0] - a[0], e[1] - a[1]), n = Math.round(L / 3.2), w = L / n, dx = (e[0] - a[0]) / L, dz = (e[1] - a[1]) / L, nx = -dz, nz = dx, P = (s, d) => [a[0] + dx * s + nx * (d || 0), a[1] + dz * s + nz * (d || 0)], bx = (s, y, d, lw, h, p, c, q) => (q || f).box(...(r => [r[0], y, r[1]])(P(s, d)), dx ? lw : p, h, dx ? p : lw, c), c0 = paso ? n / 2 - 2 : n, c1 = paso ? n / 2 + 2 : n;
    const arc = (i, j) => { const l = []; for (let k = i; k < j; k++) l.push([(k - i + .5) * w, w - .85, 2.75]); return l; }; for (const [i, j] of paso ? [[0, c0], [c1, n]] : [[0, n]]) calado(B.pi, f.m, [...P(i * w), g], (j - i) * w, Y1, arc(i, j), PG, .62);
    if (paso) { const l = w * 4; calado(B.pi, f.m, [...P(c0 * w), g], l, 8.2, [[l * .19, 3.1, 3.4], [l * .5, 4.2, 3.9], [l * .81, 3.1, 3.4]], PG, .7); for (const s of [.335, .665]) bx(c0 * w + l * s, 4.1, .12, .6, 8.2, .4, PG2); }
    for (let k = 0; k <= n; k++) if (!(k > c0 && k < c1)) bx(k * w, .3, 0, 1, .6, .9, PG3);
    for (const [y0, y1, c] of PISOS) for (const [i, j] of paso ? y0 < 8 ? [[0, c0], [c1, n]] : g === 0 ? [[0, c0 - 1], [c1 + 1, n]] : [[0, n]] : [[0, n]]) pano(P(i * w), P(j * w), y0, y1, c, w, g % Math.PI ? RO2 : RO);
    bx(L / 2, 4.68, .1, L, .2, .5, PG2); bx(L / 2, 8.2, .02, L, .16, .2, PG); bx(L / 2, 11.6, .02, L, .16, .2, PG); bx(L / 2, 14.75, .2, L + .6, .36, .9, PG); if (!baja) for (let k = 1; k < n; k++) if (!(paso && k > c0 && k < c1)) bx(k * w, 9.7, .03, .28, 9.6, .16, PG);
    /* balcones: corrido en el primero, sueltos arriba */
    const reja = (s0, s1, y) => { bx((s0 + s1) / 2, y, .42, s1 - s0, .12, .8, PG2); bx((s0 + s1) / 2, y + .98, .78, s1 - s0, .06, .06, HI, o); if (!baja) { const m = Math.round((s1 - s0) / .34); for (let k = 0; k <= m; k++) { const p = P(s0 + (s1 - s0) * k / m, .78); me.hueso([p[0], y, p[1]], [p[0], y + .98, p[1]], .018, .018, HI, 3); } } };
    for (const [i, j] of paso ? [[0, c0], [c1, n]] : [[0, n]]) reja(i * w + .2, j * w - .2, 4.95); if (!baja) for (let k = 0; k < n; k++) if (!(paso && k >= c0 - 1 && k < c1 + 1 && g === 0) && k % 2 === 0) reja((k + .5) * w - .85, (k + .5) * w + .85, 8.35);
    /* farolillos bajo los arcos y buhardillas en el tejado */
    for (let k = 1; k < n; k += 2) { if (k >= c0 && k < c1) continue; const p = P((k + .5) * w, -1.2); es.torno(p[0], 3.45, p[1], [[.08, 0], [.17, .14], [.17, .42], [.03, .56]], '#ffe2a0', 6); me.hueso([p[0], 4, p[1]], [p[0], 4.5, p[1]], .02, .02, HI, 3); }
    for (let k = 1; k < n; k += 2) { if (paso && g === 0 && k > c0 - 3 && k < c1 + 2) continue; const s = (k + .5) * w; bx(s, 15.75, -1.05, 1.35, 1.7, 1.7, RO); bx(s, 15.8, -.19, .75, 1.05, .04, '#1f2930', o); bx(s, 16.7, -1, 1.7, .16, 2, PZM2, t); }
  }
  /* techo de los soportales y de los dos pasos */
  for (const s of [-1, 1]) { f.box(0, 4.52, s * 16.95, 50, .12, 2.4, PG2).box(s * 23.95, 4.52, 0, 2.2, .12, 36, PG2); f.box(0, 7, s * 21.6, 14, .4, 11, PG2); }
  /* tiendas del fondo */
  const tienda = (a, e, k) => { const L = Math.hypot(e[0] - a[0], e[1] - a[1]), n = Math.max(1, Math.round(L / 4.4)), N = tiendas.n; tiendas.b.quad([x + a[0], 0, z + a[1]], [x + e[0], 0, z + e[1]], [x + e[0], 4.45, z + e[1]], [x + a[0], 4.45, z + a[1]], [[k / N, 0], [(k + n) / N, 0], [(k + n) / N, 1], [k / N, 1]], '#ffffff', [.7, .7, .9, .9]); };
  tienda([-25, -18], [-7, -18], 1); tienda([7, -18], [25, -18], 5); tienda([25, 18], [7, 18], 3); tienda([-7, 18], [-25, 18], 7); tienda([-25, 18], [-25, -18], 2); tienda([25, -18], [25, 18], 6);
  /* costados de los pasos y fachadas de fuera */
  for (const s of [-1, 1]) for (const v of [-1, 1]) { const A = [s * 7, v * 18], E = [s * 7, v * 27], d = s * v > 0; pano(d ? A : E, d ? E : A, 0, 6.8, 0, 4.5, PG2); }
  const W = 34, D = 27, FUERA = [[[W, -D], [-W, -D], 1], [[-W, D], [W, D], 1], [[W, D], [W, -D], 0], [[-W, -D], [-W, D], 0]];
  for (const [a, e, paso] of FUERA) { const q = u => [a[0] + (e[0] - a[0]) * u, a[1] + (e[1] - a[1]) * u], h = 7 / 68; for (const [i, j] of paso ? [[0, .5 - h], [.5 + h, 1]] : [[0, 1]]) { pano(q(i), q(j), .5, 4.7, 0, 3.4, PG, 0); pano(q(i), q(j), 4.8, 8.2, 1, 3.4, RO2); } pano(a, e, 8.2, 11.6, 1, 3.4, RO2); pano(a, e, 11.6, 14.6, 2, 3.4, RO2); }
  for (const s of [-1, 1]) { calado(B.pi, f.m, s > 0 ? [-7, D + .15, 0] : [7, -D - .15, Math.PI], 14, 8.2, [[2.7, 3.2, 3.4], [7, 4.2, 3.9], [11.3, 3.2, 3.4]], PG, .7); f.box(0, 8.25, s * (D + .3), 14.6, .36, 1.1, PG2).box(0, 7.55, s * (D + .2), 14.2, .1, .3, PG2); for (const u of [-7, -4.85, 4.85, 7]) f.box(u, 4.1, s * (D + .22), .55, 8.2, .3, PG2); for (const u of [-4.3, 0, 4.3]) f.box(u, u ? 5.35 : 6.4, s * (D + .25), .4, .8, .4, PG2); for (const u of [-2.5, 2.5]) o.bola(u, 6.7, s * (D + .2), .34, .34, .1, ORM, 9); for (const u of [-20.5, 20.5]) f.box(u, .25, s * D, 27, .5, .5, PG3); f.box(s * W, .25, 0, .5, .5, D * 2, PG3).box(s * W, 4.75, 0, .5, .2, D * 2, PG2).box(s * W, 14.75, 0, .9, .36, D * 2 + .9, PG); for (const u of [-20.5, 20.5]) f.box(u, 4.75, s * D, 27, .2, .5, PG2); f.box(0, 14.75, s * D, W * 2 + .9, .36, .9, PG); }
  /* tejado de pizarra en anillo */
  { const ex = [W + .5, D + .5], cu = [28.4, 21.3], de = [U - .5, V - .5], Y = 14.92, H = 3.3, r = (q, y) => [[-q[0], y, q[1]], [q[0], y, q[1]], [q[0], y, -q[1]], [-q[0], y, -q[1]]], A = r(ex, Y), C = r(cu, Y + H), I = r(de, Y); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; t.quad(A[i], A[j], C[j], C[i], i % 2 ? PZM2 : PZM); t.quad(I[j], I[i], C[i], C[j], i % 2 ? PZM : PZM2); } }
  const chapitel = (X, Y, Z, r) => { const l = [[r * 1.42, 0], [r * 1.15, .7], [r * .72, 1.7], [r * .5, 2.3], [r * .42, 3.4], [.06, 7]]; const g = new THREE.LatheGeometry(l.map(p => new THREE.Vector2(...p)), 4); g.rotateY(Math.PI / 4); g.translate(X, Y, Z); B.te.add(g, PZM, t.m); o.bola(X, Y + 7, Z, .22, .22, .22, ORM, 7).hueso([X, Y + 7, Z], [X, Y + 8.3, Z], .05, .02, ORM, 4); };
  const torre = (X, Z, r, y0, y1) => { caja(X, Z, r, r, y0, y1, 2, r * 2, RO, RO2); faja(X, Z, r, r, y1 + .1, .4, .8, PG); for (const s of [-1, 1]) for (const v of [-1, 1]) f.box(X + s * r, (y0 + y1) / 2, Z + v * r, .4, y1 - y0, .4, PG); chapitel(X, y1 + .3, Z, r); };
  for (const s of [-1, 1]) for (const v of [-1, 1]) torre(s * 28.4, v * 21.3, 2.7, 15, 20.2);
  /* casa del mural: cuerpo central del lado norte con dos torres */
  { const Q = V + .02; for (const s of [-1, 1]) torre(s * 9.6, -18.4, 2.75, 14.6, 21.4); caja(0, -18.4, 6.9, 2.7, 14.6, 18.2, 2, 3.45, RO, RO2); faja(0, -18.4, 6.9, 2.7, 18.3, .4, .6, PG); for (let i = 0; i < 5; i++) pina(f, -5.2 + i * 2.6, 18.5, -15.9, .8);
    MAYOR.mural = new Batch(); en(MAYOR.mural, x, z, 0).quad([-9.75, 8.25, -Q + .06], [9.75, 8.25, -Q + .06], [9.75, 14.58, -Q + .06], [-9.75, 14.58, -Q + .06], '#ffffff'); f.box(0, 15.6, -15.5, 4.4, 1.9, .3, PG); o.bola(0, 15.7, -15.32, .5, .5, .1, ORM, 12); for (let i = 0; i < 10; i++) { const a = i * .6283; o.hueso([Math.cos(a) * .6, 15.7 + Math.sin(a) * .6, -15.3], [Math.cos(a) * .88, 15.7 + Math.sin(a) * .82, -15.3], .05, .015, ORM, 4); } }
  /* centro: la aguadora y su burro */
  f.torno(0, .02, 0, [[4.6, 0], [4.6, .1], [4.3, .12], [3.9, .12], [3.9, .24], [0, .24]], PG2, 8); f.box(0, 1.55, 0, 4, 2.6, 1.8, PG).box(0, .45, 0, 4.4, .5, 2.2, PG3).box(0, 2.95, 0, 4.4, .24, 2.15, PG2); for (const v of [-1, 1]) f.box(0, 1.65, v * .93, 3, 1.5, .06, PG2).box(0, 1.65, v * .97, 2.7, 1.2, .04, PG3); for (const s of [-1, 0, 1]) for (const v of [-1, 1]) o.torno(s * .85, 1.25, v * 1, [[.12, 0], [.24, .2], [.24, .42], [.1, .58], [.15, .74]], ORM, 7);
  { const b = en(B.br, x, z, 0, 3.07), C = '#5a6152', L = '#6c745f', q = b; q.bola(-.62, 1.2, 0, .78, .42, .37, C, 12).bola(-1.2, 1.22, 0, .36, .42, .36, C, 10).hueso([-.05, 1.35, 0], [.36, 1.86, 0], .28, .18, C, 8).bola(.42, 1.92, 0, .2, .19, .15, C, 8).hueso([.44, 1.92, 0], [.8, 1.62, 0], .16, .11, C, 8).bola(.8, 1.61, 0, .13, .12, .12, L, 7); for (const s of [-1, 1]) { q.hueso([.36, 2.04, s * .09], [.22, 2.5, s * .2], .075, .02, C, 6); for (const u of [-1.2, -.12]) q.hueso([u, 1.1, s * .2], [u + .03, .55, s * .2], .14, .075, C, 7).hueso([u + .03, .55, s * .2], [u, .06, s * .2], .07, .065, C, 6).torno(u, 0, s * .2, [[.1, 0], [.08, .13]], L, 6); q.torno(-.62, .86, s * .52, [[.13, 0], [.25, .2], [.25, .46], [.1, .64], [.13, .74]], L, 9); } q.box(-.62, 1.62, 0, .62, .07, .95, L).cinta([[-1.52, 1.35, 0], [-1.68, 1, .03], [-1.66, .62, 0]], .05, C).cinta([[.8, 1.6, .1], [1, 1.35, .25], [1.18, 1.25, .3]], .018, L); figuraOficio(q, 1.28, 0, .05, 1.12, 1, C, -.3); q.torno(1.28, 2.08, .05, [[.1, 0], [.2, .14], [.2, .3], [.09, .42], [.12, .5]], L, 8); }
  /* terrazas */
  for (let k = 0; k < 6; k++) { const u = -16 + (k % 3) * 16, v = k < 3 ? 11 : -11, col = k % 2 ? '#a83a30' : '#e9dfc8'; o.hueso([u, 0, v], [u, 2.75, v], .05, .04, '#d8d4ca', 6); { const g = new THREE.ConeGeometry(2, .7, 8, 1, true); g.translate(u, 2.75, v); B.te.add(g, col, t.m); const h = new THREE.CylinderGeometry(2, 2, .22, 8, 1, true); h.translate(u, 2.3, v); B.te.add(h, col, t.m); } for (const s of baja ? [0] : [-1, 1]) { const X = u + s * 1.15, Z = v + s * .35; o.torno(X, 0, Z, [[.3, 0], [.05, .06], [.04, .7], [.45, .72], [.45, .76], [0, .77]], '#9a9d9c', 10); if (!baja) { me.torno(X + .15, .77, Z, [[.05, 0], [.06, .16]], '#e0a93c', 6); for (let i = 0; i < 3; i++) { const a = i * 2.1 + k, c = Math.cos(a), d = Math.sin(a), P2 = [X + c * .8, Z + d * .8]; me.box(P2[0], .45, P2[1], .42, .05, .42, '#7a5a3a').box(P2[0] + c * .2, .75, P2[1] + d * .2, Math.abs(d) * .4 + .05, .5, Math.abs(c) * .4 + .05, '#7a5a3a'); for (const r of [-1, 1]) for (const h of [-1, 1]) me.hueso([P2[0] + r * .17, 0, P2[1] + h * .17], [P2[0] + r * .17, .45, P2[1] + h * .17], .02, .02, HI, 3); } } } }
}

/* ---------- mercado de hierro y cristal ---------- */
function naveMercado(B, vidrio, genero) {
  const { x, z } = MERCADO_M, f = en(B.pi, x, z, Math.PI), o = en(B.te, x, z, Math.PI), d = en(B.or, x, z, Math.PI), v = en(genero, x, z, Math.PI), gl = en(vidrio, x, z, Math.PI), es = en(B.es, x, z, Math.PI), me = en(B.me, x, z, Math.PI), baja = gfx.low, W = 10, D = 9.2, OSC = '#1b3a30';
  f.box(0, .2, 0, 21, .4, 19, PG3).box(0, .5, 0, 20.6, .2, 18.8, PG2);
  /* cuatro caras: columnas, zócalo de azulejo, cristal con parteluces y arcos de hierro */
  const cara = (a, e, n, puerta) => { const L = Math.hypot(e[0] - a[0], e[1] - a[1]), ux = Math.abs(e[0] - a[0]) > .1, P = s => [a[0] + (e[0] - a[0]) * s, a[1] + (e[1] - a[1]) * s], w = L / n, dir = [(e[0] - a[0]) / L, (e[1] - a[1]) / L];
    gl.quad([a[0], 1.5, a[1]], [e[0], 1.5, e[1]], [e[0], 6, e[1]], [a[0], 6, a[1]], '#a9cdc6');
    for (let i = 0; i <= n; i++) { const p = P(i / n); if (i < n || !ux) o.torno(p[0], .55, p[1], [[.3, 0], [.3, .25], [.17, .4], [.15, 1], [.2, 1.05], [.13, 1.15], [.12, 4.4], [.24, 4.9], [.28, 5.4]], VE, 8); }
    for (let i = 0; i < n; i++) { const c = P((i + .5) / n), hueco2 = puerta && Math.abs(i + .5 - n / 2) < 1; if (!hueco2) { f.box(c[0], 1, c[1], ux ? w : .3, .9, ux ? .3 : w, i % 2 ? '#d8cfae' : '#8fb0a2'); o.box(c[0], 1.5, c[1], ux ? w : .4, .12, ux ? .4 : w, OSC); } for (const k of [-.25, 0, .25]) { const q = P((i + .5 + k) / n); if (!(baja && k)) o.box(q[0], 3.6, q[1], .07, 4.2, .07, OSC); } o.box(c[0], 3.9, c[1], ux ? w : .09, .09, ux ? .09 : w, OSC); const m = baja ? 4 : 8, A = []; for (let k = 0; k <= m; k++) { const t2 = k / m * Math.PI, s = -Math.cos(t2) * (w / 2 - .12); A.push([c[0] + dir[0] * s, 5 + Math.sin(t2) * .85, c[1] + dir[1] * s]); } o.cinta(A, .06, VE); }
    const m = P(.5); o.box(m[0], 6.15, m[1], ux ? L + .5 : .4, .4, ux ? .4 : L + .5, VE); d.box(m[0], 6.4, m[1], ux ? L + .7 : .5, .08, ux ? .5 : L + .7, ORM); };
  cara([-W, D], [W, D], 8, true); cara([W, D], [W, -D], 7); cara([W, -D], [-W, -D], 8); cara([-W, -D], [-W, D], 7);
  /* cubierta en dos alturas con linterna acristalada y crestería */
  const falda = (w0, d0, y0, w1, d1, y1, c) => { const r = (w, h, y) => [[-w, y, h], [w, y, h], [w, y, -h], [-w, y, -h]], A = r(w0, d0, y0), C = r(w1, d1, y1); for (let i = 0; i < 4; i++) o.quad(A[i], A[(i + 1) % 4], C[(i + 1) % 4], C[i], i % 2 ? c : PZM); };
  falda(W + 1.3, D + 1.3, 6.3, 5.4, 4.8, 8.5, '#5f6d74'); for (const [a, e] of [[[-5.3, 4.7], [5.3, 4.7]], [[5.3, 4.7], [5.3, -4.7]], [[5.3, -4.7], [-5.3, -4.7]], [[-5.3, -4.7], [-5.3, 4.7]]]) { gl.quad([a[0], 8.4, a[1]], [e[0], 8.4, e[1]], [e[0], 9.9, e[1]], [a[0], 9.9, a[1]], '#bfe0d6'); const n = baja ? 4 : 9; for (let i = 0; i <= n; i++) o.box(a[0] + (e[0] - a[0]) * i / n, 9.15, a[1] + (e[1] - a[1]) * i / n, .12, 1.6, .12, VE); } falda(6.2, 5.6, 9.9, 3.2, .05, 12, '#5f6d74');
  if (!baja) { for (let i = 0; i <= 16; i++) d.torno(-3.2 + i * .4, 12, 0, [[.07, 0], [.03, .1], [.07, .26], [0, .5]], ORM, 5); for (const [ax, L, k] of [[1, W, D], [0, D, W]]) for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const q = -L - 1 + (L * 2 + 2) * i / 25; me.torno(ax ? q : s * (k + 1.25), 6.02, ax ? s * (k + 1.25) : q, [[0, 0], [.07, .16], [.02, .34]], VE, 4); } }
  for (const s of [-1, 1]) pina(d, s * 3.3, 12, 0, .5);
  /* puestos: mostradores con género y toldillos rayados, a la vista tras el cristal */
  const G = ['#c4452f', '#e0a63a', '#6f9a3d', '#d9d2bd', '#8e3b52', '#dd7f35']; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = s * (2.4 + (i % 2) * 4.6), r = i < 2 ? 7 : -7; v.box(u, 1.1, r, 3.6, 1, 1.2, i % 2 ? '#7a5638' : '#8b6a48'); for (let k = 0; k < (baja ? 3 : 7); k++) v.bola(u - 1.4 + k * (baja ? 1.4 : .46), 1.72, r + (k % 2) * .3 - .1, .24, .17, .26, G[(k + i + (s > 0 ? 2 : 0)) % 6], 6); for (let k = 0; k < 6; k++) v.box(u - 1.5 + k * .6, 3.5, r, .6, .1, 1.7, k % 2 ? '#efe7d5' : ['#a83a30', '#2f6b58', '#b98a3a', '#33507a'][i]); es.torno(u, 3.9, r, [[.28, 0], [.1, .22], [0, .25]], '#ffe2a0', 7); }
}
function construyeMayor(tiendas) {
  const luz = (m, k) => { lampMats.push([m, k, 1]); return m; }, vidrio = new Batch(), genero = new Batch(), A = lotes(), C = lotes(); plazaPorticada(A, tiendas); naveMercado(C, vidrio, genero);
  for (const [b, d] of [[A, 62], [C, 45]]) { const r = ponObra(b); if (r.me) for (const m of r.me.children) { m.geometry.computeBoundingSphere(); MAYOR.menudo.push([m, d]); } }
  city.add(MAYOR.mural.mesh(luz(new THREE.MeshLambertMaterial({ map: laminaMural(), emissiveMap: laminaMural(true), emissive: lin('#ffe6c4'), emissiveIntensity: 0, vertexColors: true }), .8), false));
  city.add(genero.mesh(luz(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: lin('#c98a45'), emissiveIntensity: 0 }), .13), false));
  const g = vidrio.mesh(luz(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .34, depthWrite: false, emissive: lin('#ffb765'), emissiveIntensity: 0 }), .38), false); g.renderOrder = 6; city.add(g);
}
escucha('luces', cam => { const p = cam.position; for (const [m, d] of MAYOR.menudo) { const s = m.geometry.boundingSphere; m.visible = Math.hypot(p.x - s.center.x, p.z - s.center.z) < (gfx.low ? d * .6 : d) + s.radius * .4; } });

export { calado, construyeMayor };
