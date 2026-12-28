/* La obra: suelo de losas, muros y dos bóvedas de ladrillo ennegrecido, arcos fajones, pilares con viga de hierro,
   la escalera desde la calle, la trampilla del carbón y el hueco (tapiado o no) por donde empieza el túnel. */
import { gfx, seeded } from '../../motor/gfx.js';
import { ABAJO_CA, ANCHO_T, ARRANQUE_CA, ARRIBA_CA, HONDO_CA, NAVES_CA, TZ_CA, bovedaCA, sueloCA, techoT } from './plano.js';
import { barraCA, cajaCA, minimaCA, tuboCA } from './piezas.js';

const LADRILLO_CA = '#8d5a44', HOLLIN = '#4a3a33';
// cuadrilátero que mira hacia «d»: si sale al revés, se le da la vuelta. col: color; k: sombreado por vértice
function caraCA(B, p, uv, col, k, d) {
  const e = [0, 1, 2].map(i => p[1][i] - p[0][i]), f = [0, 1, 2].map(i => p[3][i] - p[0][i]), m = [0, 1, 2].map(i => d[i] - (p[0][i] + p[2][i]) / 2);
  const n = (e[1] * f[2] - e[2] * f[1]) * m[0] + (e[2] * f[0] - e[0] * f[2]) * m[1] + (e[0] * f[1] - e[1] * f[0]) * m[2];
  if (n < 0) { p = [p[1], p[0], p[3], p[2]]; uv = [uv[1], uv[0], uv[3], uv[2]]; k = k && [k[1], k[0], k[3], k[2]]; }
  B.quad(p[0], p[1], p[2], p[3], uv, col, k);
}
// hollín arriba, humedad abajo (y: altura sobre el suelo del sótano)
const sombraCA = y => y < .12 ? .55 : y < .5 ? .72 : y < 1.6 ? .98 : y < 2.3 ? .84 : .66;
// paño vertical en el plano eje=c, de u0 a u1 y de ya a yb (sobre el suelo del sótano), partido en hiladas para sombrear
function pano(B, eje, c, u0, u1, ya, yb, dentro, col = LADRILLO_CA) {
  const pt = (u, y) => eje === 'x' ? [c, HONDO_CA + y, u] : [u, HONDO_CA + y, c], cortes = [ya, .12, .5, 1.6, 2.3, yb].filter(y => y >= ya && y <= yb).sort((a, b) => a - b);
  for (let i = 0; i < cortes.length - 1; i++) { const a = cortes[i], b = cortes[i + 1]; if (b - a < .01) continue; caraCA(B, [pt(u0, a), pt(u1, a), pt(u1, b), pt(u0, b)], [[u0, a], [u1, a], [u1, b], [u0, b]], col, [sombraCA(a), sombraCA(a), sombraCA(b), sombraCA(b)], dentro); }
}
// testero bajo una bóveda: tiras verticales que siguen el arco; hueco(z) dice desde qué altura empieza el muro
function testero(B, x, z0, z1, dentro, hueco) {
  const N = gfx.low ? 8 : 22; for (let i = 0; i < N; i++) {
    const a = z0 + (z1 - z0) * i / N, b = z0 + (z1 - z0) * (i + 1) / N, ya = bovedaCA(a, z0, z1), yb = bovedaCA(b, z0, z1), ha = hueco ? hueco(a) : 0, hb = hueco ? hueco(b) : 0;
    const cortes = [0, .5, 1.6, 2.3, 9];
    for (let j = 0; j < 4; j++) {
      const p = y => Math.max(ha, Math.min(ya, y)), q = y => Math.max(hb, Math.min(yb, y)), c = cortes[j], d = cortes[j + 1]; if (p(d) - p(c) < .005 && q(d) - q(c) < .005) continue;
      caraCA(B, [[x, HONDO_CA + p(c), a], [x, HONDO_CA + q(c), b], [x, HONDO_CA + q(d), b], [x, HONDO_CA + p(d), a]], [[a, p(c)], [b, q(c)], [b, q(d)], [a, p(d)]], LADRILLO_CA, [sombraCA(p(c)), sombraCA(q(c)), sombraCA(q(d)), sombraCA(p(d))], dentro);
    }
  }
}
// bóveda de cañón a lo largo de x; las hiladas oscurecen hacia la clave y hay calvas de hollín y de sal
function canon(B, z0, z1, x0, x1) {
  const r = seeded(Math.round(z0 * 71 + 900)), N = gfx.low ? 8 : 18, zc = (z0 + z1) / 2, M = Math.ceil((x1 - x0) / (gfx.low ? 2.6 : 1.4)); let s = 0; const Z = i => zc - Math.cos(Math.PI * i / N) * (z1 - z0) / 2;
  const tono = []; for (let j = 0; j <= M; j++) { tono.push([]); for (let i = 0; i <= N; i++) tono[j].push(.62 + .42 * r() - .2 * Math.sin(Math.PI * i / N)); }
  for (let i = 0; i < N; i++) {
    const a = Z(i), b = Z(i + 1), ya = bovedaCA(a, z0, z1), yb = bovedaCA(b, z0, z1), largo = Math.hypot(b - a, yb - ya);
    for (let j = 0; j < M; j++) { const u = x0 + (x1 - x0) * j / M, v = x0 + (x1 - x0) * (j + 1) / M; caraCA(B, [[u, HONDO_CA + ya, a], [v, HONDO_CA + ya, a], [v, HONDO_CA + yb, b], [u, HONDO_CA + yb, b]], [[s, u], [s, v], [s + largo, v], [s + largo, u]], LADRILLO_CA, [tono[j][i], tono[j + 1][i], tono[j + 1][i + 1], tono[j][i + 1]], [u, HONDO_CA + 1, zc]); }
    s += largo;
  }
}
// arco fajón: dovelas que sobresalen bajo la bóveda
function fajon(B, x, z0, z1) {
  const N = minimaCA() ? 6 : gfx.low ? 9 : 17, zc = (z0 + z1) / 2, Z = i => zc - Math.cos(Math.PI * (i + .15) / (N + .3)) * (z1 - z0) / 2;
  for (let i = 0; i < N; i++) { const a = Z(i), b = Z(i + 1), ya = bovedaCA(a, z0, z1), yb = bovedaCA(b, z0, z1), g = Math.atan2(yb - ya, b - a); B.add(cajaCA(.42, .16, Math.hypot(b - a, yb - ya) - .012, x, HONDO_CA + (ya + yb) / 2 - .06, (a + b) / 2, -g), i % 2 ? '#7a4734' : '#6a3d2e'); }
}
const enHueco = z => Math.abs(z - TZ_CA) < ANCHO_T / 2 ? techoT((z - TZ_CA) / (ANCHO_T / 2)) : 0;

function obraCA(G) {
  const K = G.K, L = K.lote(0, 0, 'lad'), S = K.lote(0, 0, 'suelo'), N = NAVES_CA;
  // suelo del sótano (la escalera tapa su trozo)
  for (const [x0, x1, z0, z1] of [[-7, 4.6, -6, 5], [4.6, 6.2, -6, 4.6], [6.2, 7, -6, 5]]) S.floor(x0, x1, z0, z1, HONDO_CA, 2.2, '#77706a');
  // muros largos (hasta el arranque) y testeros
  pano(L, 'z', -6, -7, 7, 0, ARRANQUE_CA, [0, 0, 0]);
  pano(L, 'z', 5, -7, 4.6, 0, ARRANQUE_CA, [0, 0, 0]); pano(L, 'z', 5, 6.2, 7, 0, ARRANQUE_CA, [0, 0, 0]);
  testero(L, -7, N[0][0], N[0][1], [0, 0, -3], enHueco); testero(L, -7, N[1][0], N[1][1], [0, 0, 2]);
  testero(L, 7, N[0][0], N[0][1], [0, 0, -3]); testero(L, 7, N[1][0], N[1][1], [0, 0, 2], z => z > 4.4 ? ARRANQUE_CA + .1 : 0); pano(L, 'x', 7, 4.4, 5, 0, ARRANQUE_CA, [0, 0, 4]);
  for (const [z0, z1] of N) { canon(L, z0, z1, -7, 7); for (const x of [-6.75, -2.5, 1.5, 5.3]) fajon(L, x, z0, z1); }
  // pilares con basa, capitel de dos hiladas y la viga de hierro remachada que recoge las dos bóvedas
  for (const x of [-2.5, 1.5]) {
    K.c(x, 0, -.6, .7, .22, .7, '#8f877a', false, 'suelo');
    K.c(x, .22, -.6, .54, 1.66, .54, '#6e4433', false, 'lad'); K.c(x, 1.88, -.6, .66, .1, .66, '#7c4d39', false, 'lad'); K.c(x, 1.98, -.6, .8, .1, .8, '#865641', false, 'lad'); K.solido(x, -.6, .62, .62, 2.1);
    for (const s of [-1, 1]) K.c(x + s * .29, .22, -.31, .06, 1.66, .06, '#4c4a48', false, 'metal');
  }
  for (const [y, h, d] of [[2.08, .05, .34], [2.13, .2, .07], [2.33, .05, .3]]) K.c(0, y, -.6, 14, h, d, '#5a4438', false, 'metal');
  if (!gfx.low) for (let x = -6.8; x < 6.9; x += .62) for (const s of [-1, 1]) K.bola(x, 2.19, -.6 + s * .045, .018, .018, .012, '#7b5f4c', 4, 'metal');
  escaleraCA(G); trampillaCA(G);
}

function escaleraCA(G) {
  const K = G.K, L = K.lote(5.4, 7, 'lad'), N = 13, largo = ARRIBA_CA - ABAJO_CA, paso = largo / N;
  for (let i = 0; i < N; i++) {      // peldaños de piedra gastados por el centro
    const z1 = ARRIBA_CA - i * paso, y = HONDO_CA * (i + 1) / N;
    K.OB.lote(0, 'suelo').box(5.4, (y + HONDO_CA - .02) / 2, z1 - paso / 2, 1.6, y - HONDO_CA + .02, paso, i % 2 ? '#8b847a' : '#7d766d');
    if (minimaCA()) continue;
    K.OB.lote(0, 'liso').box(5.4, y + .006, z1 - paso + .04, 1.56, .012, .07, '#3f3a35');
    K.OB.lote(0, 'liso').box(5.4 + (i % 3 - 1) * .08, y + .003, z1 - paso / 2, .7, .006, paso - .08, '#9a938a');
  }
  K.OB.lote(0, 'suelo').floor(4.6, 6.2, ARRIBA_CA, 10.2, .001, 1.6, '#8b847a');
  // muros de la caja de escalera y techo inclinado
  for (const [x, d] of [[4.6, 5.4], [6.2, 5.4]]) for (const [za, zb] of [[5, 6.2], [6.2, 7.4], [7.4, 8.6], [8.6, 10.2]]) {
    const ya = sueloCA(5.4, za), yb = sueloCA(5.4, zb);
    caraCA(L, [[x, HONDO_CA, za], [x, HONDO_CA, zb], [x, yb + 2.5, zb], [x, ya + 2.5, za]], [[za, 0], [zb, 0], [zb, yb + 2.5 - HONDO_CA], [za, ya + 2.5 - HONDO_CA]], '#9a6a52', [.6, .6, .85, .85], [d, ya + 1, (za + zb) / 2]);
  }
  for (const [za, zb] of [[5, ARRIBA_CA], [ARRIBA_CA, 10.2]]) caraCA(L, [[4.6, sueloCA(5.4, za) + 2.5, za], [6.2, sueloCA(5.4, za) + 2.5, za], [6.2, sueloCA(5.4, zb) + 2.5, zb], [4.6, sueloCA(5.4, zb) + 2.5, zb]], [[0, za], [1.6, za], [1.6, zb], [0, zb]], HOLLIN, null, [5.4, -5, (za + zb) / 2]);
  // boca de la escalera desde el sótano: dintel de viga vieja y jambas
  const yb = sueloCA(5.4, 5) + 2.5;
  K.OB.lote(0, 'madera').box(5.4, yb + .06, 5, 1.95, .2, .24, '#4a3324');
  for (const x of [4.52, 6.28]) K.OB.lote(0, 'lad').box(x, (HONDO_CA + yb) / 2, 5, .18, yb - HONDO_CA, .22, '#6a4333');
  caraCA(L, [[4.6, yb, 5], [6.2, yb, 5], [6.2, HONDO_CA + ARRANQUE_CA + .02, 5], [4.6, HONDO_CA + ARRANQUE_CA + .02, 5]], [[0, 0], [1.6, 0], [1.6, .5], [0, .5]], LADRILLO_CA, null, [5.4, 0, 0]);
  // puerta de la calle por dentro: tablones, herrajes, mirilla y cerrojo
  K.OB.lote(0, 'lad').box(5.4, 1.25, 10.25, 1.6, 2.5, .08, '#5f3d2f');
  for (let i = 0; i < 7; i++) K.OB.lote(0, 'madera').box(4.89 + i * .17, 1.06, 10.18, .162, 2.12, .05, ['#5d4028', '#66472d', '#553a25'][i % 3]);
  for (const y of [.32, 1.1, 1.86]) { K.OB.lote(0, 'metal').box(5.4, y, 10.14, 1.18, .07, .025, '#2e2b29'); for (let i = 0; i < 7; i++) K.OB.lote(0, 'metal').add(tuboCA(.016, .02, 4.89 + i * .17, y, 10.12, Math.PI / 2, 0, 0, 6), '#8b8079'); }
  for (const x of [4.72, 6.08]) K.OB.lote(0, 'madera').box(x, 1.15, 10.16, .14, 2.3, .14, '#3d2a1b'); K.OB.lote(0, 'madera').box(5.4, 2.25, 10.16, 1.5, .14, .14, '#3d2a1b');
  K.OB.lote(0, 'metal').box(5.85, 1.12, 10.11, .2, .05, .04, '#a58a4a'); K.OB.lote(0, 'metal').box(5.93, 1.02, 10.11, .05, .16, .03, '#3a3633');
  // pasamanos de hierro en la pared y la pera de la luz
  K.OB.lote(0, 'metal').add(barraCA([4.7, .95, ARRIBA_CA], [4.7, HONDO_CA + .95, ABAJO_CA + .1], .024), '#514c48');
  for (let i = 0; i <= 4; i++) { const z = ARRIBA_CA - i * (largo - .1) / 4; K.OB.lote(0, 'metal').add(barraCA([4.6, sueloCA(5.4, z) + .9, z], [4.7, sueloCA(5.4, z) + .93, z], .012, 5), '#514c48'); }
}

// la tolva: un tragaluz a la altura de la calle en el muro sur, con su reja, la hoja abierta y la canal de chapa
function trampillaCA(G) {
  const M = G.K.OB.lote(0, 'metal'), x = -3.9, y = HONDO_CA + 1.72;
  G.K.OB.lote(0, 'liso').box(x, y, 4.97, 1.18, .72, .03, '#171310');
  for (const [dx, dy, w, h] of [[0, .42, 1.4, .12], [0, -.42, 1.4, .12], [-.66, 0, .12, .72], [.66, 0, .12, .72]]) M.box(x + dx, y + dy, 4.93, w, h, .12, '#453c36');
  for (let i = -3; i <= 3; i++) M.add(tuboCA(.012, .72, x + i * .16, y, 4.9, 0, 0, 0, 5), '#2c2825');
  M.add(cajaCA(1.2, .05, .55, x, y - .5, 4.7, -.5), '#5b4d42');
  // canal inclinada hasta el montón, con sus costillas y la compuerta
  const a = -.86, L = 1.5;
  M.add(cajaCA(.92, .035, L, x, HONDO_CA + .86, 4.24, a), '#4d4440');
  for (const s of [-1, 1]) M.add(cajaCA(.04, .2, L, x + s * .47, HONDO_CA + .95, 4.24, a), '#5a4a3e');
  for (let i = -2; i <= 2; i++) M.add(cajaCA(.96, .05, .05, x, HONDO_CA + .86 + i * .22 - .02, 4.24 + i * .19, a), '#2f2a27');
  for (const s of [-1, 1]) M.add(barraCA([x + s * .5, HONDO_CA, 4.0], [x + s * .5, HONDO_CA + .82, 4.2], .025), '#3a3430');
}

// el hueco del túnel: cerco de ladrillo a sardinel; antes de la fase 3 sigue tapiado, con la marca de tiza
function marcoHuecoCA(G) {
  const B = G.K.OB.lote(0, 'lad'), n = 15, pts = [];
  for (let y = .1; y < 1.45; y += .15) pts.push([-1, y]); for (let i = 0; i <= n; i++) { const t = Math.PI * i / n, u = -Math.cos(t); pts.push([u, techoT(u)]); } for (let y = 1.35; y > 0; y -= .15) pts.push([1, y]);
  for (let i = 0; i < pts.length; i++) { const [u, y] = pts[i], arco = y > 1.45, g = arco ? Math.atan2(u, (y - 1.45) / .85) : u * Math.PI / 2; B.add(cajaCA(.14, .3, .135, -6.95, HONDO_CA + y + (arco ? .1 * Math.cos(g) : 0), TZ_CA + u * (ANCHO_T / 2 + .14) + (arco ? 0 : 0), g), i % 2 ? '#8a5340' : '#6c3f30'); }
}
function taponCA(G) {
  const L = G.K.OB.lote(0, 'lad'), r = seeded(61), N = 20;
  for (let i = 0; i < N; i++) { const a = TZ_CA - ANCHO_T / 2 + ANCHO_T * i / N, b = a + ANCHO_T / N, ya = techoT(-1 + 2 * i / N), yb = techoT(-1 + 2 * (i + 1) / N); caraCA(L, [[-7, HONDO_CA, a], [-7, HONDO_CA, b], [-7, HONDO_CA + yb, b], [-7, HONDO_CA + ya, a]], [[a, 0], [b, 0], [b, yb], [a, ya]], r() < .5 ? '#9a6650' : '#93604a', [.6, .6, .95, .95], [0, 0, TZ_CA]); }
  const T = G.K.OB.lote(0, 'liso');
  for (const s of [-1, 1]) T.add(cajaCA(.008, 1.05, .045, -6.985, HONDO_CA + 1.05, TZ_CA, s * .72), '#e9e6da');
  for (let i = 0; i < 26; i++) { const g = i / 26 * Math.PI * 2; T.add(cajaCA(.008, .11, .02, -6.986, HONDO_CA + 1.05 + Math.sin(g) * .6, TZ_CA + Math.cos(g) * .6, -g), '#e9e6da'); }
}

export { marcoHuecoCA, obraCA, taponCA };
