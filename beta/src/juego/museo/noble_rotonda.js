/* Rotonda Norte: cuatro columnas corintias con su entablamento, la escalera monumental que baja a Arte Antiguo
   (ojo abierto en el suelo, con balaustrada), el grupo central y la rosa de los vientos donde resuena la cúpula. */
import { gfx } from '../../motor/gfx.js';
import { patMueble } from '../banco/patio_piezas.js';
import { MARMOL_A, MARMOL_B, ORO_A, nobleArco, nobleColumna, nobleEntablamento, noblePilastra } from './noble_piezas.js';
import { ESTATUAS_M, peanaNoble } from './noble_estatuas.js';
import { bancoNoble, camaraNoble, cartelaSalaNoble, extintorNoble, salidaNoble, sondaHumedad } from './noble_muebles.js';

// hueco de la escalera en el suelo y rincón de la rosa que devuelve la voz
const OJO_E = { x0: -1.5, x1: 1.5, z0: -19.55, z1: -17.05 }, ROSA_R = [-3.4, -20];

function sueloRotonda(s, OB) {
  const L = OB.lote(s.id, s.suelo), o = OJO_E;
  L.floor(s.x0, s.x1, s.z0, o.z0, 0, 2.2); L.floor(s.x0, s.x1, o.z1, s.z1, 0, 2.2);
  L.floor(s.x0, o.x0, o.z0, o.z1, 0, 2.2); L.floor(o.x1, s.x1, o.z0, o.z1, 0, 2.2);
}

// peldaños que bajan hacia el norte hasta un rellano con su puerta, forrados de piedra
function escaleraMonumental(K, focos) {
  const o = OJO_E, B = K.OB.lote('rotonda', 'mu_marmol'), R = K.OB.lote('rotonda', 'mu_terciopelo'), M = patMueble(K, 0, -18.3, 0), n = 12, h = .14, p = .2;
  const w = o.x1 - o.x0;
  for (let i = 0; i < n; i++) {
    const z = o.z1 - p * (i + .5), y = -h * (i + 1);
    B.box(0, y - .07, z, w, .14, p, i % 2 ? '#d6cdba' : '#e2dac8'); B.box(0, y - .01, z + p / 2, w, .04, .03, '#f1ebdd');
    R.box(0, y + .004, z, 1.3, .012, p, '#7a1f2c'); R.box(0, y - h / 2, z + p / 2 + .006, 1.3, h, .012, '#63202a');
    K.OB.lote('rotonda', 'mu_oro').box(0, y + .015, z + p / 2 - .02, 1.42, .016, .018, ORO_A);
  }
  const yf = -h * n, zf = o.z1 - p * n;
  B.box(0, yf - .1, (zf + o.z0) / 2, w, .2, zf - o.z0, '#8f877a');
  // paredes del ojo: tres caras de sillería que se oscurecen hacia abajo
  const uv = [[0, 0], [1.4, 0], [1.4, 1.2], [0, 1.2]], k = [.34, .34, .95, .95], col = '#b7ad98';
  B.quad([o.x0, yf, o.z1], [o.x0, yf, o.z0], [o.x0, 0, o.z0], [o.x0, 0, o.z1], uv, col, k);
  B.quad([o.x1, yf, o.z0], [o.x1, yf, o.z1], [o.x1, 0, o.z1], [o.x1, 0, o.z0], uv, col, k);
  B.quad([o.x0, yf, o.z0], [o.x1, yf, o.z0], [o.x1, 0, o.z0], [o.x0, 0, o.z0], uv, col, k);
  B.quad([o.x1, yf, o.z1], [o.x0, yf, o.z1], [o.x0, 0, o.z1], [o.x1, 0, o.z1], uv, col, k);
  // puerta del sótano en el rellano, con su luz cálida
  const H = K.OB.lote('rotonda', 'ma_hueco'), z = o.z0 + .012;
  H.quad([-.62, yf, z], [.62, yf, z], [.62, yf + 1.34, z], [-.62, yf + 1.34, z], [[0, 0], [1, 0], [1, 1], [0, 1]], '#2a1a0c', [2.4, 2.4, .3, .3]);
  for (const sx of [-.7, .7]) B.box(sx, yf + .7, z + .03, .16, 1.4, .08, MARMOL_A);
  B.box(0, yf + 1.43, z + .04, 1.7, .18, .1, MARMOL_A);
  for (const sx of [-1.16, 1.16]) { K.OB.lote('rotonda', 'mu_oro').box(sx, yf + 1.15, z + .06, .09, .2, .09, ORO_A); K.OB.lote('rotonda', 'luz').box(sx, yf + 1.29, z + .07, .1, .14, .1, '#ffcf85'); }
  focos.push({ x: 0, y: 1.2, z: -18.9, c: '#ffc477', i: 3.5, al: 3.2 });
}

// balaustre de piedra torneado
const PERFIL_BAL = [[0, 0], [.075, 0], [.045, .08], [.085, .22], [.032, .55], [.06, .66], [.055, .72]];

function balaustrada(K) {
  const o = OJO_E, M = patMueble(K, 0, -18.3, 0), n = gfx.low ? 6 : 7;
  const tramo = (x0, z0, x1, z1) => {
    const l = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, T = patMueble(K, mx, mz, a);
    T.b(0, 0, 0, l, .12, .24, MARMOL_B, 'mu_marmol', .015).b(0, .84, 0, l + .06, .12, .26, MARMOL_A, 'mu_marmol', .04).c(0, .962, 0, l, .012, .06, ORO_A, 'mu_oro');
    for (let i = 0, k = Math.round(l / .27); i < k; i++) T.torno((i + .5 - k / 2) * l / k, .12, 0, PERFIL_BAL, MARMOL_A, 'mu_marmol', n);
    K.solido(mx, mz, Math.abs(x1 - x0) + .26, Math.abs(z1 - z0) + .26, 1.05);
  };
  const x = o.x1 + .15;
  tramo(-x, o.z1 - .05, -x, o.z0 - .15); tramo(x, o.z1 - .05, x, o.z0 - .15); tramo(-x, o.z0 - .15, x, o.z0 - .15);
  // pilastrones de arranque con sus farolas
  for (const s of [-1, 1]) {
    M.b(s * x, 0, o.z1 + 18.3 + .08, .34, 1.08, .34, MARMOL_A, 'mu_marmol', .03).b(s * x, 1.08, o.z1 + 18.38, .42, .09, .42, MARMOL_B, 'mu_marmol', .03);
    M.torno(s * x, 1.17, o.z1 + 18.38, [[0, 0], [.09, 0], [.03, .05], [.022, .42], [.07, .47], [0, .48]], ORO_A, 'mu_oro', 10).bola(s * x, 1.78, o.z1 + 18.38, .13, .13, .13, '#fff0cc', 'luz', 10);
    K.foco(s * x, 1.9, o.z1 + .1, '#ffd9a0', 1.6, { al: 3 });
  }
  K.hojaPared('ma_rotulos', 13, 0, 1.18, o.z0 - .18, 1.4, .4, Math.PI);
  M.b(0, .96, o.z0 - .15 + 18.3, 1.5, .44, .05, ORO_A, 'mu_oro', .01);
  K.hojaPared('ma_rotulos', 13, 0, 1.18, o.z0 - .12, 1.4, .4, 0);
}

function rosaVientos(K) {
  const [x, z] = ROSA_R, M = patMueble(K, x, z, 0), L = K.OB.lote('rotonda', 'mu_oro');
  M.cil(0, .001, 0, .68, .006, '#3a342c', 'mu_marmol', 24).aro(0, .009, 0, .62, .014, ORO_A, 'mu_oro', { rx: Math.PI / 2 }, 28).aro(0, .009, 0, .36, .008, ORO_A, 'mu_oro', { rx: Math.PI / 2 }, 22);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, r = i % 2 ? .34 : .58, p = (d, g) => [x + Math.sin(a + g) * d, .012, z + Math.cos(a + g) * d], c = [x, .012, z];
    L.quad(c, p(.1, -.6), p(r, 0), p(r, 0), [[0, 0], [1, 0], [1, 1], [1, 1]], '#e0bc62'); L.quad(c, p(r, 0), p(.1, .6), p(.1, .6), [[0, 0], [1, 0], [1, 1], [1, 1]], '#8a6a2a');
  }
}

function amueblaRotonda(K, focos) {
  for (const sx of [-4.8, 4.8]) for (const sz of [-23.8, -16.2]) {
    nobleColumna(K, sx, sz, 0, { h: 6.9, r: .3, orden: 'corintio', col: '#c99a86', oro: ORO_A });
    K.solido(sx, sz, .9, .9, 6.9);
    // dado de entablamento de cada columna, unido a su muro
    const s = Math.sign(sx), M = patMueble(K, sx + s * .9, sz, 0);
    M.b(0, 6.9, 0, 2.5, .2, .66, MARMOL_A, 'mu_marmol', .02).b(s * .06, 7.1, 0, 2.36, .28, .56, MARMOL_B, 'mu_marmol', .015).b(0, 7.38, 0, 2.66, .14, .86, MARMOL_A, 'mu_marmol', .04);
  }
  for (const [x, z, a, l] of [[0, -25.85, 0, 13.7], [0, -14.15, Math.PI, 13.7], [-6.85, -20, Math.PI / 2, 11.7], [6.85, -20, -Math.PI / 2, 11.7]]) nobleEntablamento(K, x, z, a, l, 6.9);
  for (const sx of [-1, 1]) {
    for (const z of [-23.8, -16.2]) noblePilastra(K, sx * 6.85, z, -sx * Math.PI / 2, { h: 6.9, w: .56 });
    for (const x of [2.1, 4.8]) { noblePilastra(K, sx * x, -25.85, 0, { h: 6.9, w: .5 }); noblePilastra(K, sx * x, -14.15, Math.PI, { h: 6.9, w: .5 }); }
  }
  nobleArco(K, 0, -14.15, Math.PI, 4.0, 4.4, { flecha: 1.0, hondo: 0 });
  nobleArco(K, -6.85, -19, Math.PI / 2, 2.8, 4.4);
  nobleArco(K, 6.85, -18, -Math.PI / 2, 3.2, 4.4);
  nobleArco(K, 0, -25.85, 0, 2.0, 2.5, { flecha: .3 });
  cartelaSalaNoble(K, 10, 0, 4.95, -14.15, Math.PI, 1.2);
  escaleraMonumental(K, focos);
  balaustrada(K);
  // el grupo central sobre su tambor
  peanaNoble(K, ESTATUAS_M[0], 0);
  K.foco(1.6, 4.4, -20.2, '#fff0d4', 9, { al: 6 }); K.foco(-1.8, 3.6, -23.4, '#dfe6ff', 3, { al: 4.5 });
  rosaVientos(K);
  bancoNoble(K, -5.9, -22.6, Math.PI / 2, 1.6, .6); bancoNoble(K, 5.9, -22.6, Math.PI / 2, 1.6, .6);
  extintorNoble(K, -6.85, -15.2, Math.PI / 2);
  salidaNoble(K, 0, 5.45, -14.15, Math.PI, .55);
  sondaHumedad(K, 6.85, 1.75, -22.6, -Math.PI / 2);
  camaraNoble(K, -6.6, 6.6, -14.4, 2.3);
}

export { ROSA_R, amueblaRotonda, sueloRotonda };
