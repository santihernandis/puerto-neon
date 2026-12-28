/* Arquitectura de la zona B: paredes con sus huecos, molduras corridas, arrimaderos, arcos de puerta y techos de casetones.
   Cada pared se trabaja en sus propias medidas: «u» a lo largo y «v» hacia dentro de la sala. */
import { gfx } from '../../motor/gfx.js';
import { patFilete, patMoldura, patMueble, patPlano } from '../banco/patio_piezas.js';
import { altoPuertaM, salaM } from './plano.js';

// las cuatro paredes de una sala: punto medio, giro, largo, huecos (en «u») y tramos macizos
function mbMuros(K, id) {
  const s = salaM(id), G = .15, cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, w = s.x1 - s.x0 - G * 2, d = s.z1 - s.z0 - G * 2;
  return [['n', cx, s.z0 + G, 0, w], ['s', cx, s.z1 - G, Math.PI, w], ['o', s.x0 + G, cz, Math.PI / 2, d], ['e', s.x1 - G, cz, -Math.PI / 2, d]].map(([lado, x, z, a, largo]) => {
    const sn = Math.round(Math.sin(a)), cs = Math.round(Math.cos(a));
    const huecos = s.px.filter(p => (lado === 'n' || lado === 's') ? p.eje === 'z' && Math.abs(p.z - z) < .35 : p.eje === 'x' && Math.abs(p.x - x) < .35)
      .map(p => ({ u: (p.x - x) * cs - (p.z - z) * sn, w: p.w, h: altoPuertaM(p), p })).sort((q, r) => q.u - r.u);
    const tramos = []; let u = -largo / 2;
    for (const q of huecos) { if (q.u - q.w / 2 - u > .05) tramos.push([u, q.u - q.w / 2]); u = q.u + q.w / 2; }
    if (largo / 2 - u > .05) tramos.push([u, largo / 2]);
    return { lado, x, z, a, largo, huecos, tramos, sala: s, M: patMueble(K, x, z, a), pto: (u, v = 0) => [x + u * cs + v * sn, z - u * sn + v * cs] };
  });
}
// moldura corrida en todos los tramos macizos; perfil: [[saliente, altura], …] de abajo arriba
function mbCorrida(K, muros, perfil, col, k, sobrePuertas) {
  for (const m of muros) for (const [a, b] of sobrePuertas ? [[-m.largo / 2, m.largo / 2]] : m.tramos) { const [x, z] = m.pto((a + b) / 2); patFilete(K, x, z, m.a, b - a, perfil, col, k); }
}
// reparte «paso» metros dentro de cada tramo y llama a f(muro, u, ancho)
function mbReparte(muros, paso, f, margen = .04) {
  for (const m of muros) for (const [a, b] of m.tramos) { const n = Math.max(1, Math.round((b - a - margen * 2) / paso)), an = (b - a - margen * 2) / n; for (let i = 0; i < n; i++) f(m, a + margen + an * (i + .5), an); }
}
// recuadro moldurado sobre una pared (entrepaño, casetón de pared)
function mbRecuadro(K, m, u, y, w, h, perfil, col, k, v0 = 0) {
  const [x, z] = m.pto(u, .1);
  patMoldura(K.lote(x, z, k), (p, q, r) => { const [X, Z] = m.pto(u + p, v0 + r); return [X, y + q, Z]; }, w, h, perfil, col);
}
/* techo de casetones: nx × nz huecos, vigas a «prof» bajo el techo; f(M, ancho, fondo) remata cada hueco */
function mbArtesonado(K, id, nx, nz, o) {
  const s = salaM(id), x0 = s.x0 + .15, z0 = s.z0 + .15, w = (s.x1 - s.x0 - .3) / nx, d = (s.z1 - s.z0 - .3) / nz, y = s.alto, p = o.prof || .34, b = o.viga || .11;
  const L = K.lote((s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, o.k || 'mb_madera'), F = o.kf ? K.lote((s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, o.kf) : L;
  const perfil = o.perfil || [[0, p], [b, p], [b + .05, p - .07], [b + .11, p - .08], [b + .16, p - .16], [b + .2, p - .16]], ult = perfil[perfil.length - 1];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const cx = x0 + w * (i + .5), cz = z0 + d * (j + .5), f = patPlano(y, cx, cz);
    patMoldura(L, f, w, d, perfil, o.col);
    const a = w / 2 - ult[0], c = d / 2 - ult[0], q = ult[1];
    F.quad(f(-a, -c, q), f(a, -c, q), f(a, c, q), f(-a, c, q), [[0, 0], [a, 0], [a, c], [0, c]], o.fondo);
    if (o.cada) o.cada(patMueble(K, cx, cz, 0), w - ult[0] * 2, d - ult[0] * 2, y - q, i, j);
  }
}
/* arco sobre un hueco: rellena las enjutas, hace el intradós y devuelve la curva. forma: 'medio', 'apuntado', 'rebajado' o 'dintel' */
function mbCurva(forma, w, arranque, alto) {
  const r = w / 2, pts = [], n = gfx.low ? 6 : 12;
  for (let i = 0; i <= n; i++) {
    const u = -r + w * i / n, t = u / r; let y = alto;
    if (forma === 'medio') y = arranque + (alto - arranque) * Math.sqrt(Math.max(0, 1 - t * t));
    else if (forma === 'apuntado') y = arranque + (alto - arranque) * Math.sqrt(Math.max(0, 4 - (Math.abs(t) + 1) ** 2)) / Math.sqrt(3);
    else if (forma === 'rebajado') y = arranque + (alto - arranque) * (1 - t * t);
    pts.push([u, y]);
  }
  return pts;
}
// jambas, enjutas e intradós del hueco «q» de la pared «m»; devuelve la curva del arco
function mbHueco(K, m, q, forma, rise, col, k) {
  const [x, z] = m.pto(q.u, .12), L = K.lote(x, z, k), H = q.h, pts = mbCurva(forma, q.w, H - rise, H - (forma === 'dintel' ? 0 : .06));
  const P = (u, y, v) => { const [X, Z] = m.pto(q.u + u, v); return [X, y, Z]; }, uv = (a, b) => [[0, 0], [a, 0], [a, b], [0, b]];
  if (forma !== 'dintel') for (let i = 1; i < pts.length; i++) {
    const [a, ya] = pts[i - 1], [b, yb] = pts[i];
    L.quad(P(a, ya, .004), P(b, yb, .004), P(b, H, .004), P(a, H, .004), uv(b - a, H - ya), col);
    L.quad(P(a, ya, -.15), P(b, yb, -.15), P(b, yb, .004), P(a, ya, .004), uv(b - a, .16), col, [.7, .7, 1, 1]);
  }
  for (const s of [-1, 1]) {      // jambas: tapan el grueso del muro
    const u = s * q.w / 2, y1 = forma === 'dintel' ? H : H - rise, A = P(u, 0, -.15), B = P(u, 0, .004), C = P(u, y1, .004), D = P(u, y1, -.15);
    if (s < 0) L.quad(B, A, D, C, uv(.16, y1), col); else L.quad(A, B, C, D, uv(.16, y1), col);
  }
  if (forma === 'dintel') L.quad(P(-q.w / 2, H, -.15), P(q.w / 2, H, -.15), P(q.w / 2, H, .004), P(-q.w / 2, H, .004), uv(q.w, .16), col);
  return pts;
}
// baquetón que sigue una curva del arco: ancho «g» y saliente «s»
function mbArquivolta(m, q, pts, g, s, col, k, fuera = 0) {
  for (let i = 1; i < pts.length; i++) {
    const [a, ya] = pts[i - 1], [b, yb] = pts[i], l = Math.hypot(b - a, yb - ya) + g * .35, an = Math.atan2(yb - ya, b - a), ox = -Math.sin(an) * fuera, oy = Math.cos(an) * fuera;
    m.M.c(q.u + (a + b) / 2 + ox, (ya + yb) / 2 - g / 2 + oy, s / 2, l, g, s, col, k, { rz: an });
  }
}
// columnilla o pilastra con basa y capitel, adosada a la pared
function mbPilastra(m, u, h, ancho, col, k, o = {}) {
  const M = m.M, s = o.saliente || .09, cap = o.cap || col;
  M.b(u, 0, s / 2 + .02, ancho + .1, .22, s + .06, col, k, .012).b(u, .22, s / 2, ancho + .05, .07, s + .02, col, k, .012).b(u, .29, s / 2 - .01, ancho, h - .55, s, col, k, .008);
  if (!gfx.low && o.estrias !== 0) for (const i of [-1, 1]) M.cil(u + i * ancho * .2, .45, s - .012, .02, h - .9, col, k, 5);
  M.b(u, h - .27, s / 2, ancho + .05, .05, s + .03, cap, o.kc || k, .008).b(u, h - .22, s / 2, ancho + .02, .14, s + .02, col, k, .012).b(u, h - .08, s / 2 + .01, ancho + .14, .08, s + .08, cap, o.kc || k, .012);
  if (!gfx.low) for (const e of [-1, 0, 1]) M.rombo(u + e * ancho * .3, h - .17, s + .015, .06, .08, .04, cap, o.kc || k);
}

export { mbArquivolta, mbArtesonado, mbCorrida, mbHueco, mbMuros, mbPilastra, mbRecuadro, mbReparte };
