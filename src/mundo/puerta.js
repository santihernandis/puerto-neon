/* Puerta de Alcalá: puerta monumental de tres arcos en su glorieta. Diseño propio: relieves, emblema y remates inventados. */
import { enX, enZ } from '../nucleo/plano.js';
import { escucha } from '../nucleo/eventos.js';
import { Batch, M, gfx, groundTex, lampMats, lin, std } from '../motor/gfx.js';
import { city } from './world.js';
import { en } from './jardin.js';
const PUERTA = { x: 290, z: -95, giro: -.3, W: 13, menudo: [] };
const GR = '#b9b1a2', GR2 = '#9d9484', CZ = '#d3c8b2', CZ2 = '#bbae95', CZ3 = '#a39678', BRON = '#5d6b55';

function arcos(B, m) {      // muro de una pieza con los tres huecos
  const w = PUERTA.W / 7, s = new THREE.Shape(), Y = 7.35; s.moveTo(-6.5, 0); for (let i = 0; i < 3; i++) { const a = -6.5 + w * (1 + i * 2), y = i === 1 ? 5.75 : 5.2; s.lineTo(a, 0); s.lineTo(a, y); s.absarc(a + w / 2, y, w / 2, Math.PI, 0, true); s.lineTo(a + w, 0); } s.lineTo(6.5, 0); s.lineTo(6.5, Y); s.lineTo(-6.5, Y); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 3.1, bevelEnabled: false, curveSegments: gfx.low ? 6 : 16 }), u = g.attributes.uv; g.translate(0, 0, -1.55); for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * .25, u.getY(i) * .25); B.mu.add(g, GR, m);
}
function ciguena(p, x, y, z, a, pico) {      // de pie sobre una pata
  const c = Math.cos(a), s = Math.sin(a), q = (l, h, f) => [x + c * l + s * f, y + h, z - s * l + c * f], B = '#ece7da', N = '#26272b', R = '#c4562f';
  p.hueso(q(0, 0, 0), q(0, .42, 0), .018, .02, R, 4).hueso(q(0, .5, -.18), q(0, .56, .2), .1, .13, B, 8).bola(...q(0, .56, .16), .13, .13, .14, B, 8).hueso(q(0, .53, -.12), q(0, .44, -.42), .11, .02, N, 6).hueso(q(0, .6, .22), q(0, .86, .3), .06, .04, B, 6).bola(...q(0, .91, .31), .06, .06, .07, B, 7).hueso(q(0, .91, .36), q(0, .91 + pico, .64), .022, .005, R, 4);
}
function granPuerta(B) {
  const { x, z, giro } = PUERTA, f = en(B.pi, x, z, giro), o = en(B.br, x, z, giro), baja = gfx.low, w = PUERTA.W / 7, pilares = [-3, -1, 1, 3].map(i => i * w); arcos(B, f.m);
  f.box(0, .05, 0, 13.2, .1, 4.2, CZ2);
  for (const v of [-1, 1]) {
    /* columnas adosadas sobre pedestal, dos medias cañas por pilar en los extremos */
    for (const u of pilares) { f.box(u, .62, v * 1.7, w + .02, 1.24, .5, GR2).box(u, 1.28, v * 1.72, w + .12, .12, .62, CZ2).torno(u, 1.34, v * 1.86, [[.46, 0], [.46, .1], [.4, .16], [.43, .24], [.34, .32], [.33, 1.8], [.285, 4.75], [.33, 4.8], [.3, 4.88], [.4, 5.2], [.46, 5.42], [.3, 5.44]], CZ, 14).box(u, 6.82, v * 1.86, .96, .12, .8, CZ2);
      if (!baja) { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; f.hueso([u + Math.cos(a) * .3, 6.24, v * 1.86 + Math.sin(a) * .3], [u + Math.cos(a) * .46, 6.68, v * 1.86 + Math.sin(a) * .42], .07, .05, CZ, 5); } for (const s of [-1, 1]) f.box(u + s * .72, 4, v * 1.6, .28, 5.3, .16, CZ2); } }
    /* dovelas y clave de cada arco, impostas y guirnaldas */
    for (let i = 0; i < 3; i++) { const u = (i - 1) * 2 * w, y = i === 1 ? 5.75 : 5.2, r = w / 2, n = baja ? 5 : 11; for (let k = 0; k < n; k++) { const a = k / n * Math.PI, e = (k + 1) / n * Math.PI, P = (t, q) => [u - v * Math.cos(t) * q, y + Math.sin(t) * q, v * 1.63]; f.quad(P(a, r), P(a, r + .3), P(e, r + .3), P(e, r), k % 2 ? CZ : CZ2); }
      f.box(u, y + r + .16, v * 1.62, .34, .56, .34, CZ).bola(u, y + r + .2, v * 1.8, .12, .16, .1, CZ2, 8); for (const s of [-1, 1]) f.box(u + s * (r + .12), y, v * 1.6, .26, .16, .2, CZ2);
      if (!baja && i !== 1) { const c = []; for (let k = 0; k <= 10; k++) { const t = k / 10; c.push([u - .8 + t * 1.6, 6.98 - Math.sin(t * Math.PI) * .34, v * 1.66]); } for (const q of c) f.bola(...q, .085, .085, .07, CZ2, 5); } }
    /* friso con triglifos y dentículos */
    if (!baja) { for (let i = 0; i < 27; i++) f.box(-6.24 + i * .48, 7.72, v * 1.84, .16, .34, .08, CZ2); for (let i = 0; i < 40; i++) f.box(-6.6 + i * .3385, 8.02, v * 2.02, .15, .12, .16, CZ); }
    /* tableros del ático y emblema */
    for (const s of [-1, 1]) { f.box(s * 4.35, 8.98, v * 1.42, 3.1, .86, .1, CZ2).box(s * 4.35, 8.98, v * 1.46, 2.86, .64, .06, CZ3); for (const k of [-1, 0, 1]) f.torno(s * 4.35 + k * .85, 8.74, v * 1.5, [[.13, 0], [.07, .08], [.15, .24], [.11, .4], [0, .44]], CZ, 7); }
    f.box(0, 9.72, v * 1.53, 3.2, 2.02, .1, CZ3); o.torno(0, 8.86, v * 1.62, [[.4, 0], [.32, .1], [.06, .12], [.05, .6]], BRON, 7); { const n = baja ? 7 : 16; for (let i = 0; i < n; i++) { const a = i * 2.4, r = .62 * Math.sqrt((i + .4) / n); o.bola(Math.cos(a) * r, 9.92 + Math.sin(a) * r * .82, v * 1.64, .23, .21, .1, i % 3 ? BRON : '#6e7d62', 7); } }
    for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI, c = Math.cos(a), s = Math.sin(a), l = i % 2 ? 1.02 : 1.24; o.hueso([c * .82, 9.86 + s * .7, v * 1.63], [c * l, 9.86 + s * l * .84, v * 1.63], .045, .012, '#c79b3e', 4); }
    f.quad([v * -1.9, 11.08, v * 1.55], [v * 1.9, 11.08, v * 1.55], [0, 11.98, v * 1.55], [0, 11.98, v * 1.55], CZ2);
  }
  /* entablamento, ático y frontón */
  f.box(0, 7.44, 0, 13.3, .22, 3.9, CZ2).box(0, 7.74, 0, 13.1, .42, 3.64, CZ).box(0, 8.12, 0, 13.6, .1, 4.1, CZ2).box(0, 8.26, 0, 14, .2, 4.5, CZ);
  f.box(0, 8.95, 0, 12.5, 1.2, 2.8, GR).box(0, 9.6, 0, 12.9, .16, 3.2, CZ).box(0, 9.7, 0, 3.9, 2.4, 3, GR).box(0, 10.98, 0, 4.4, .2, 3.6, CZ);
  for (const s of [-1, 1]) { const A = [s * 2.35, 11.08], T = [0, 12.18]; f.quad(s > 0 ? [A[0], A[1], 1.8] : [T[0], T[1], 1.8], s > 0 ? [A[0], A[1], -1.8] : [T[0], T[1], -1.8], s > 0 ? [T[0], T[1], -1.8] : [A[0], A[1], -1.8], s > 0 ? [T[0], T[1], 1.8] : [A[0], A[1], 1.8], CZ2); for (const v of [-1, 1]) f.hueso([s * 2.3, 11.14, v * 1.68], [0, 12.14, v * 1.68], .12, .12, CZ, 5); }
  /* jarrones con llama de piedra y nido de cigüeñas */
  const jarron = (u, y, v, k) => f.torno(u, y, v, [[.3 * k, 0], [.3 * k, .14 * k], [.1 * k, .24 * k], [.13 * k, .34 * k], [.36 * k, .66 * k], [.38 * k, .86 * k], [.24 * k, 1 * k], [.3 * k, 1.08 * k], [.12 * k, 1.3 * k], [.02, 1.6 * k]], CZ, 10); for (const s of [-1, 1]) for (const v of [-1, 1]) { jarron(s * 5.75, 9.68, v * 1.05, 1); if (!baja) jarron(s * 3.1, 9.68, v * 1.05, .8); } jarron(0, 12.12, 0, .75);
  { const u = 4.4, n = baja ? 9 : 34; for (let i = 0; i < n; i++) { const a = i * 2.39, r = .5 + (i % 5) * .035, y = 9.74 + (i % 6) * .055; o.hueso([u + Math.cos(a) * r, y, Math.sin(a) * r], [u + Math.cos(a + 1.25) * r, y + .05, Math.sin(a + 1.25) * r], .035, .02, i % 3 ? '#6b5338' : '#836a49', 4); } o.torno(u, 9.7, 0, [[.45, 0], [.55, .24], [0, .26]], '#5d4931', 9); ciguena(o, u + .12, 9.94, .1, giro + 1.1, .02); ciguena(o, u - .2, 9.94, -.16, giro + 2.4, .2); }
  /* jardín: flores en anillo, con paso libre delante de los arcos, y setos bajos */
  const n = baja ? 44 : 150; for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = 6.55 + (i * 7 % 5 - 2) * .11, u = Math.cos(a) * r, v = Math.sin(a) * r; if (Math.abs(v) < 2.7 || [-2, 0, 2].some(k => Math.abs(u - k * w) < .85)) continue; const p = f.pt([u, 0, v]), k = baja ? 1.6 : .8 + i * 3 % 4 * .12, C = ['#8a4aa0', '#c98f2a', '#b8303f'][(Math.abs(u) < 3 ? 0 : 1) + (i / 9 | 0) % 2]; B.fl.ball(p[0], .1, p[2], .13 * k, .13 * k, .13 * k, '#3f6b30', 5); B.fl.ball(p[0] + .03, .13 + .1 * k, p[2], .08 * k, .055 * k, .08 * k, C, 4); }
  for (const s of [-1, 1]) for (const v of [-1, 1]) { const m = baja ? 3 : 9; for (let i = 0; i < m; i++) { const u = s * (1.35 + (i + .5) / m * 1.05), q = f.pt([u, 0, v * 4.6]); B.fl.ball(q[0], .24, q[2], .24, .3, .26, i % 2 ? '#3a5f2e' : '#446c35', 7); } const q = f.pt([s * 5.35, 0, v * 3.4]); B.fl.ball(q[0], .42, q[2], .5, .52, .5, '#3a5f2e', 9); }
}
function construyePuerta() {
  const B = { mu: new Batch(), pi: new Batch(), br: new Batch(), fl: new Batch() }; granPuerta(B);
  const sillar = groundTex('#f1ece2', .1, .2, (g, W) => { g.strokeStyle = 'rgba(70,58,40,.5)'; g.lineWidth = W / 170; const h = W / 8; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, i * h); g.lineTo(W, i * h); g.stroke(); for (let k = 0; k < 4; k++) { const u = (k + (i % 2) * .5) * W / 4; g.beginPath(); g.moveTo(u, i * h); g.lineTo(u, (i + 1) * h); g.stroke(); } } });
  const luz = (m, k) => { lampMats.push([m, k, 1]); return m; }, pon = (b, m, som) => { const g = b.chunks(M(m), som); city.add(g); return g; }, c = { emissive: lin('#b0733a'), emissiveIntensity: 0 };
  pon(B.mu, luz(new THREE.MeshLambertMaterial(Object.assign({ map: sillar, vertexColors: true }, c)), .13), true); pon(B.pi, luz(new THREE.MeshLambertMaterial(Object.assign({ map: groundTex('#f4f0e8', .08, .16), vertexColors: true, side: THREE.DoubleSide }, c)), .15), true);
  pon(B.br, std({ vertexColors: true, roughness: .55, metalness: .1 }, .8), true); PUERTA.menudo = pon(B.fl, new THREE.MeshLambertMaterial({ vertexColors: true }), false).children;
}
escucha('luces', cam => { const d = Math.hypot(cam.position.x - enX(PUERTA.x), cam.position.z - enZ(PUERTA.z)); for (const m of PUERTA.menudo) m.visible = d < (gfx.low ? 50 : 70); });

export { construyePuerta };
