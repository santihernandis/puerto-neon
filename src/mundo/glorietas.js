/* Tres glorietas: la fuente de la barquera, la columna de la vigía y la puerta de los oficios. Diseños propios con figuras inventadas. */
import { escucha } from '../nucleo/eventos.js';
import { Batch, M, gfx, lampMats, lin, lowSeg, std, waterNormal } from '../motor/gfx.js';
import { city } from './world.js';
import { chorros, en } from './jardin.js';
import { lotes, pina, ponObra } from './sol.js';
import { figuraOficio } from './palacio_real.js';
import { calado } from './mayor.js';
import { talud } from './templo_plaza.js';
const BARQUERA = { x: 195, z: 45 }, VIGIA = { x: 212, z: -200 }, OFICIOS = { x: -150, z: 220, giro: -.5 }, GLO = { menudo: [] };
const MRM = '#e4dccb', MRM2 = '#cbc1ad', MRM3 = '#a0967f', GRT = '#8d877c', BRG = '#5d6a55', BRG2 = '#768468', DOG = '#cfa040', FLR = ['#c8473f', '#e4b64c', '#efe8dc', '#8a6aa8'];

/* pilón con moldura, agua y arriate de flores alrededor */
function vaso(B, agua, c, R, lados) {
  const f = en(B.pi, c.x, c.z, 0), v = en(B.ve, c.x, c.z, 0), me = en(B.me, c.x, c.z, 0), es = en(B.es, c.x, c.z, 0), baja = gfx.low, n = baja ? 14 : 40;
  f.torno(0, 0, 0, [[R + .25, 0], [R + .25, .16], [R + .02, .2], [R - .08, .72], [R + .1, .84], [R + .1, 1.02], [R - .34, 1.02], [R - .38, .4]], MRM2, lados); const g = new THREE.CircleGeometry(R - .34, lowSeg(36)); g.rotateX(-Math.PI / 2); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * .3, p.getZ(i) * .3); g.translate(c.x, .84, c.z); agua.add(g, '#ffffff');
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832, s = Math.sin(a), k = Math.cos(a); v.bola(s * (R + .62), .16, k * (R + .62), .36, .24, .36, i % 2 ? '#47742f' : '#54843a', 6); if (!baja) me.bola(s * (R + .66), .42, k * (R + .66), .13, .1, .13, FLR[(i >> 1) % 4], 5); } for (let i = 0; i < 8; i++) { const a = (i + .5) * .7854; es.box(Math.sin(a) * (R - .5), .9, Math.cos(a) * (R - .5), .22, .1, .22, '#bfe4e8'); } return f;
}
/* figura femenina de pie: falda al viento, blusa, brazos dados por sus manos [x, y, z] */
function mujer(f, x, y, z, k, izq, der, C, D, viento) {
  const q = (a, h, b) => [x + a * k, y + h * k, z + b * k], baja = gfx.low; f.torno(x, y, z, [[.37, 0], [.36, .12], [.27, .55], [.2, .95], [.16, 1.06]].map(p => p.map(t => t * k)), C, baja ? 9 : 22, baja ? null : (a, h) => 1 + (h < y + .7 * k ? .09 * Math.sin(a * 8) + viento * .16 * Math.sin(a - 2.4) : 0)); f.hueso(q(0, 1.02, 0), q(0, 1.42, .02), .16 * k, .2 * k, C, 10).bola(...q(0, 1.45, .02), .24 * k, .1 * k, .13 * k, C, 10).bola(...q(0, 1.08, 0), .19 * k, .06 * k, .16 * k, D, 10).hueso(q(0, 1.48, .02), q(0, 1.62, .03), .065 * k, .06 * k, C, 7).bola(...q(0, 1.74, .04), .11 * k, .14 * k, .125 * k, C, 11).bola(...q(0, 1.79, -.02), .125 * k, .12 * k, .13 * k, D, 10).bola(...q(0, 1.72, .165), .02 * k, .03 * k, .025 * k, C, 5);
  for (const [s, m] of [[-1, izq], [1, der]]) { const h = [s * .22, 1.43, .02], c = [(h[0] + m[0]) / 2 + s * .1, (h[1] + m[1]) / 2 - .1, (h[2] + m[2]) / 2 - .04]; f.hueso(q(...h), q(...c), .065 * k, .055 * k, C, 7).hueso(q(...c), q(...m), .055 * k, .04 * k, C, 7).bola(...q(...m), .05 * k, .055 * k, .05 * k, C, 6); }
}

/* ---------- fuente de la barquera ---------- */
function fuenteBarquera(B, agua) {
  const c = BARQUERA, me = en(B.me, c.x, c.z, 0), cano = en(B.or, c.x, c.z, 0), f = (vaso(B, agua, c, 5.6, lowSeg(40)), en(B.pi, c.x, c.z, 0, .1, 1.24)), o = en(B.or, c.x, c.z, 0, .1, 1.24), baja = gfx.low, L = [];
  /* peñas y olas de piedra que levantan la barca */
  for (const [u, h, q, r, s] of [[0, 1, 0, 1.9, .9], [-1.1, .9, -1.2, 1.2, .8], [1.2, .9, -1, 1.15, .75], [.2, .9, 1.5, 1.3, .7], [0, 1.7, -.2, 1.3, .55]]) f.bola(u, h, q, r, s, r * 1.05, GRT, baja ? 7 : 9); for (let i = 0; i < 9; i++) { const a = i * .698 + .3, s = Math.sin(a), k = Math.cos(a), r = 1.9 + i % 3 * .28; f.bola(s * r, .62, k * r, .55, .34 + i % 2 * .2, .5, i % 2 ? GRT : MRM3, baja ? 6 : 8); }
  /* casco: cuadernas unidas, roda alta y remate de caracola */
  const n = baja ? 6 : 12, sec = t => { const w = .98 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.6)), .6) + .05, z = t * 2.7, top = 2.9 + t * t * .75; return [[-w, top, z], [-w * .82, top - .5, z], [-w * .3, 2 + t * t * .8, z], [w * .3, 2 + t * t * .8, z], [w * .82, top - .5, z], [w, top, z]]; };
  for (let i = 0; i < n; i++) { const a = sec(-1 + 2 * i / n), e = sec(-1 + 2 * (i + 1) / n); for (let j = 0; j < 5; j++) f.quad(a[j], e[j], e[j + 1], a[j + 1], j === 0 || j === 4 ? MRM : MRM2); f.hueso(a[0], e[0], .075, .075, MRM, 5).hueso(a[5], e[5], .075, .075, MRM, 5).quad([a[1][0], a[1][1] + .08, a[1][2]], [a[4][0], a[4][1] + .08, a[4][2]], [e[4][0], e[4][1] + .08, e[4][2]], [e[1][0], e[1][1] + .08, e[1][2]], MRM3); } f.cinta([[0, 3.5, 2.6], [0, 4.1, 2.95], [0, 4.55, 2.85], [0, 4.6, 2.55], [0, 4.4, 2.48]], .13, MRM); for (const [h, q] of [[3.5, 2.6], [4.1, 2.95], [4.55, 2.85], [4.6, 2.55]]) f.bola(0, h, q, .15, .15, .15, MRM, 7); o.bola(0, 4.48, 2.66, .15, .15, .15, DOG, 8); f.box(0, 2.95, -1.3, 1.6, .1, .4, MRM2);
  /* la barquera, con sombrero de ala ancha y remo */
  mujer(f, 0, 2.65, -.1, 1.55, [-.4, 1.2, .3], [.42, 1.58, .22], MRM, MRM2, 1); f.torno(0, 5.38, -.06, [[.62, 0], [.6, .05], [.24, .07], [.21, .28], [0, .32]], MRM2, 14).hueso([.95, 5.9, .55], [-1.75, 1.35, .7], .055, .055, MRM2, 6).hueso([-1.6, 1.62, .7], [-2.1, .75, .72], .1, .2, MRM2, 6).cinta([[.1, 5.25, -.22], [.16, 4.9, -.36], [.1, 4.5, -.38], [.17, 4.25, -.36]], .07, MRM2);
  { const X = -.62, Z = 1.25; f.torno(X, 2.95, Z, [[.3, 0], [.36, .3], [.33, .32], [.28, .05]], MRM3, 9); for (let i = 0; i < 5; i++) f.bola(X + Math.cos(i * 1.3) * .16, 3.28, Z + Math.sin(i * 1.3) * .16, .16, .1, .09, MRM, 6); }
  /* dos carpas de bronce que saltan por delante y echan agua */
  for (const s of [-1, 1]) { const b = en(B.br, c.x + s * 2.95, c.z + 1.3, s * .45, .62, .8), P = t => [0, 2.1 * Math.sin(.25 + t * 2.3), -1.6 + t * 3.1], m = baja ? 7 : 16, r = t => .56 * Math.pow(Math.sin(.2 + t * 2.45), .75); for (let i = 0; i < m; i++) b.hueso(P(i / m), P((i + 1) / m), r(i / m), r((i + 1) / m), BRG, 11).bola(...P((i + 1) / m), r((i + 1) / m), r((i + 1) / m), r((i + 1) / m), BRG, 11); const q = P(1), w = P(0); b.bola(q[0], q[1] - .02, q[2], .33, .3, .32, BRG2, 9).torno(q[0], q[1] - .1, q[2] + .24, [[.13, 0], [.19, .06], [.12, .14]], BRG, 8); for (const k of [-1, 1]) b.bola(k * .3, q[1] + .16, q[2] - .02, .07, .08, .08, DOG, 6).quad([k * .4, 1.5, .1], [k * 1.05, 1.05, -.3], [k * .95, .75, -.55], [k * .4, 1.2, -.3], BRG2).quad([0, w[1] + .1, w[2] + .1], [k * .75, w[1] + .55, w[2] - .75], [k * .3, w[1] + .2, w[2] - .6], [0, w[1] + .1, w[2] - .3], BRG2); b.quad([0, 2.45, .2], [0, 3, -.35], [0, 2.4, -.95], [0, 1.9, -.7], BRG2);
    if (!baja) for (let i = 2; i < 13; i++) for (const k of [-1, 0, 1]) { const t = (i + (k ? .5 : 0)) / 16, g = P(t), R = r(t); b.bola(k * R * .62, g[1] + R * (k ? .74 : .95), g[2] + .04, .13, .06, .13, BRG2, 5); } const a = s * .45, h = .62 + q[1] * .8, l = (q[2] + .4) * .8; L.push([[s * 2.95 + Math.sin(a) * l, h, 1.3 + Math.cos(a) * l], [s * .45, 1.9, 1], .72, 60, .3]); }
  for (let i = 0; i < 10; i++) { const a = i * .6283 + .314, s = Math.sin(a), k = Math.cos(a); L.push([[s * 5.05, 1, k * 5.05], [-s * 1.9, 4.2, -k * 1.9], .88, 26, .22]); cano.torno(s * 5.05, .84, k * 5.05, [[.1, 0], [.06, .1], [.05, .2]], DOG, 6); } if (!baja) for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 3.2 + i % 3 * .6; me.torno(Math.sin(a) * r, .86, Math.cos(a) * r, [[0, 0], [.3, .01], [.31, .03], [0, .03]], '#5c8a4a', 8); }
  chorros(city, c.x, c.z, L, 8);
}

/* ---------- columna de la vigía ---------- */
function columnaVigia(B, agua) {
  const c = VIGIA, f = vaso(B, agua, c, 5, lowSeg(36)), o = en(B.or, c.x, c.z, 0), br = en(B.br, c.x, c.z, 0), es = en(B.es, c.x, c.z, 0), me = en(B.me, c.x, c.z, 0), baja = gfx.low, L = [];
  f.torno(0, .3, 0, [[2.9, 0], [2.9, .8], [2.6, .95], [2.6, 1.25], [0, 1.25]], GRT, 8); talud(f, 0, 0, 1.65, 1.65, 1.5, 1.4, 1.4, 4.4, MRM, MRM2); f.box(0, 1.7, 0, 3.6, .4, 3.6, MRM2).box(0, 4.55, 0, 3.3, .3, 3.3, MRM2).box(0, 4.85, 0, 2.7, .3, 2.7, MRM);
  /* cuatro proas de bronce con farol y un cano cada una */
  for (let i = 0; i < 4; i++) { const g = i * Math.PI / 2, p = en(B.br, c.x, c.z, g), e = en(B.es, c.x, c.z, g), q = en(B.or, c.x, c.z, g), A = [[-.75, 3.3, 1.5], [.75, 3.3, 1.5], [.4, 1.95, 1.6], [-.4, 1.95, 1.6]], T = [0, 3.65, 3], K = [0, 2.2, 2.5]; p.quad(A[0], A[3], K, T, BRG).quad(A[2], A[1], T, K, BRG2).quad(A[0], T, A[1], A[0], BRG2).hueso(A[0], T, .07, .07, BRG2, 5).hueso(A[1], T, .07, .07, BRG2, 5).hueso(T, K, .08, .07, BRG, 5).cinta([T, [0, 4, 3.15], [0, 4.2, 3], [0, 4.1, 2.85]], .07, BRG2); q.bola(0, 3.95, 1.55, .32, .32, .1, DOG, 10); e.torno(0, 2.55, 2.75, [[.05, 0], [.13, .1], [.13, .34], [.02, .44]], '#ffe2a0', 6); const s = Math.sin(g), k = Math.cos(g); L.push([[s * 2.62, 2.05, k * 2.62], [s * 1.5, .3, k * 1.5], .5, 34, .25]); }
  /* fuste acanalado con maroma dorada en espiral y capitel de olas */
  f.torno(0, 5, 0, [[1.15, 0], [1.15, .25], [.92, .4], [.82, .55], [.8, 3], [.68, 7.6], [.76, 7.7], [.76, 7.85], [.66, 7.9]], MRM, baja ? 12 : 30, baja ? null : (a, h) => h > 5.6 && h < 12.5 ? 1 - .06 * Math.abs(Math.sin(a * 8)) : 1); { const l = [], n = baja ? 24 : 70; for (let i = 0; i <= n; i++) { const t = i / n, a = t * 21, r = .9 - t * .13; l.push([Math.sin(a) * r, 5.9 + t * 6.4, Math.cos(a) * r]); } o.cinta(l, .055, DOG); }
  f.torno(0, 12.9, 0, [[.66, 0], [.8, .35], [1.2, .75], [1.2, .85]], MRM2, 12); for (let i = 0; i < 8; i++) { const a = i * .7854, s = Math.sin(a), k = Math.cos(a), t = [-k, s]; f.cinta([[s * .8, 13, k * .8], [s * 1.12, 13.4, k * 1.12], [s * 1.38 + t[0] * .1, 13.62, k * 1.38 + t[1] * .1], [s * 1.36 + t[0] * .3, 13.42, k * 1.36 + t[1] * .3]], .085, MRM); } f.box(0, 13.9, 0, 2.3, .3, 2.3, MRM).torno(0, 14.05, 0, [[.85, 0], [.8, .35], [0, .36]], MRM2, 12);
  /* la vigía otea con catalejo; pañuelo al viento y una gaviota a sus pies */
  mujer(f, 0, 14.4, 0, 1.75, [-.08, 1.76, .42], [.1, 1.72, .26], MRM, MRM2, -1); o.hueso([.02, 17.42, .32], [-.02, 17.56, 1.05], .09, .06, DOG, 7).hueso([-.02, 17.56, 1.05], [-.04, 17.63, 1.45], .055, .075, DOG, 7); f.cinta([[.05, 17.3, -.2], [.35, 17.2, -.55], [.6, 17.35, -.9], [.95, 17.2, -1.15]], .1, MRM2).bola(.62, 14.65, .35, .13, .13, .24, MRM, 8).bola(.62, 14.86, .55, .08, .08, .09, MRM, 7).hueso([.62, 14.86, .62], [.62, 14.83, .76], .03, .01, DOG, 4).hueso([.62, 14.68, .15], [.62, 14.7, -.14], .08, .02, MRM2, 5);
  for (const s of [-1, 1]) for (const q of [-1, 1]) pina(f, s * 1.4, 4.7, q * 1.4, .7); es.torno(0, 13.78, 0, [[1.3, 0], [1.3, .06]], '#ffdca0', 12); if (!baja) for (let i = 0; i < 16; i++) { const a = i * .3927; me.bola(Math.sin(a) * 2.7, 1.62, Math.cos(a) * 2.7, .12, .1, .12, FLR[i % 4], 5); }
  chorros(city, c.x, c.z, L, 7);
}

/* ---------- puerta de los oficios ---------- */
function puertaOficios(B) {
  const { x, z, giro } = OFICIOS, f = en(B.pi, x, z, giro), o = en(B.or, x, z, giro), es = en(B.es, x, z, giro), v = en(B.ve, x, z, giro), me = en(B.me, x, z, giro), baja = gfx.low, P = 1.7;
  /* muro de dos arcos, idéntico por las dos caras, y machones con columnas */
  calado(B.pi, f.m, [-5, P, 0], 10, 9.4, [[3, 2.1, 5.8], [7, 2.1, 5.8]], MRM, P * 2); for (const u of [-4, 0, 4]) f.box(u, .5, 0, 2.16, 1, 3.7, MRM3);
  for (const s of [-1, 1]) { const F = P * s; for (const u of [-4, 0, 4]) { for (const k of [-.58, .58]) f.torno(u + k, 1, F + s * .28, [[.32, 0], [.32, .2], [.22, .32], [.19, 5.6], [.24, 5.65], [.34, 6.1], [.36, 6.3]], MRM2, 9); f.box(u, 7.45, F + s * .22, 1.9, .3, .75, MRM2); f.box(u, 4.3, F + s * .05, .62, 1.7, .1, MRM3); }
    /* emblema de cada machón: espiga, tijeras y martillo cruzado con llana */
    const q = F + s * .14; for (let i = 0; i < 6; i++) for (const k of [-1, 1]) o.hueso([-4, 3.9 + i * .16, q], [-4 + k * .16, 4.06 + i * .16, q], .035, .05, DOG, 4); o.hueso([-4, 3.6, q], [-4, 4.95, q], .025, .025, DOG, 4); for (const k of [-1, 1]) { o.hueso([k * -.16, 3.9, q], [k * .16, 4.9, q], .035, .02, DOG, 4); const l = []; for (let i = 0; i <= 8; i++) l.push([k * -.19 + Math.cos(i * .7854) * .11, 3.78 + Math.sin(i * .7854) * .12, q]); o.cinta(l, .025, DOG); o.hueso([4 - k * .2, 3.7, q], [4 + k * .18, 4.75, q], .03, .03, DOG, 4); } o.box(4.18, 4.8, q, .34, .16, .1, DOG).quad([3.7, 4.6, q], [3.98, 4.7, q], [3.8, 5.05, q], [3.8, 5.05, q], DOG);
    /* arcos moldurados con clave */
    for (const u of [-2, 2]) { const l = []; for (let i = 0; i <= (baja ? 7 : 14); i++) { const a = i / (baja ? 7 : 14) * Math.PI; l.push([u + Math.cos(a) * 1.16, 5.8 + Math.sin(a) * 1.16, F + s * .05]); } f.cinta(l, .12, MRM2).box(u, 7.05, F + s * .12, .42, .7, .3, MRM2); es.torno(u, 6.05, s * .9, [[.04, 0], [.16, .12], [.16, .42], [.02, .56]], '#ffe2a0', 6); }
    /* friso de herramientas y guirnalda en el ático */
    if (!baja) for (let i = 0; i < 26; i++) me.box(-4.9 + i * .392, 8.98, F + s * .32, .2, .22, .22, MRM3); f.box(0, 10.75, F + s * .02, 5.2, 1.2, .12, MRM3); for (let i = 0; i < 4; i++) { const l = []; for (let j = 0; j <= 6; j++) { const t = j / 6; l.push([-2.3 + (i + t) * 1.15, 11.1 - Math.sin(t * Math.PI) * .38, F + s * .14]); } o.cinta(l, .06, DOG); } }
  f.box(0, 9.2, 0, 10.7, .4, 4.1, MRM2).box(0, 9.55, 0, 11.3, .3, 4.7, MRM).box(0, 10.75, 0, 9.4, 2.1, 3.3, MRM).box(0, 11.95, 0, 10, .3, 3.9, MRM2).box(0, 12.35, 0, 5.4, .55, 2.6, MRM).box(0, 12.7, 0, 5.8, .18, 3, MRM2);
  /* oficios en lo alto alrededor de una gran campana, y faroles al pie */
  for (const [u, k, y] of [[-4.2, 0, 12.1], [-2, 1, 12.78], [2, 3, 12.78], [4.2, 2, 12.1]]) { figuraOficio(f, u, y, .35, 1.2, k, MRM, 0); } for (const s of [-1, 1]) f.box(s * .85, 13.8, 0, .3, 2.1, .5, MRM2); f.box(0, 14.95, 0, 2.3, .3, .8, MRM); talud(f, 0, 0, 1.1, .4, 15.1, .1, .1, 15.8, MRM2, MRM); o.torno(0, 13.2, 0, [[.6, 0], [.5, .2], [.36, .8], [.2, 1.15], [0, 1.25]], DOG, 12).bola(0, 13.16, 0, .13, .16, .13, '#6b5426', 7);
  for (const s of [-1, 1]) for (const k of [-1, 1]) { const X = s * 5.75, Z = k * 1.5; f.torno(X, 0, Z, [[.42, 0], [.42, .4], [.3, .55], [.3, .9], [.38, 1]], GRT, 8); v.bola(X, 1.28, Z, .48, .42, .48, '#4d7a35', 8); if (!baja) for (let i = 0; i < 7; i++) me.bola(X + Math.cos(i * 2.4) * .4, 1.35 + (i % 3) * .1, Z + Math.sin(i * 2.4) * .4, .1, .09, .1, FLR[i % 3], 5); }
}
function construyeGlorietas() {
  const agua = new Batch(); for (const [g, d] of [[fuenteBarquera, 55], [columnaVigia, 55], [puertaOficios, 60]]) { const l = lotes(); g(l, agua); const r = ponObra(l); if (r.me) for (const m of r.me.children) { m.geometry.computeBoundingSphere(); GLO.menudo.push([m, d]); } }
  const w = gfx.flat ? new THREE.MeshLambertMaterial({ color: lin('#3a6d70'), emissive: lin('#2f6f78'), emissiveIntensity: 0 }) : M(std({ color: lin('#1f4c50'), roughness: .16, metalness: .1, normalMap: waterNormal, normalScale: new THREE.Vector2(.6, .6), emissive: lin('#2f6f78'), emissiveIntensity: 0 }, 1)); lampMats.push([w, .35, 1]); city.add(agua.mesh(w, false));
}
escucha('luces', cam => { const p = cam.position; for (const [m, d] of GLO.menudo) { const s = m.geometry.boundingSphere; m.visible = Math.hypot(p.x - s.center.x, p.z - s.center.z) < (gfx.low ? d * .6 : d) + s.radius * .4; } });

export { construyeGlorietas };
