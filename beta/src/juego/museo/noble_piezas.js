/* Piezas de arquitectura de la planta noble: fustes estriados, columnas jónicas y corintias, pilastras,
   entablamentos con dentículos y arcos de paso moldurados. */
import { gfx } from '../../motor/gfx.js';
import { patFilete, patMueble } from '../banco/patio_piezas.js';

const MARMOL_A = '#e8e2d4', MARMOL_B = '#d3cab6', ORO_A = '#c9a24a';

// fuste con estrías: cada estría tiene sus vértices, así que las aristas quedan vivas
function nobleFuste(r0, r1, h, estrias) {
  const n = estrias || 20, cortes = gfx.low ? 2 : 3, P = [], U = [], I = [], anillos = [0, .34, .68, 1];
  for (let e = 0; e < n; e++) {
    const base = P.length / 3;
    for (const t of anillos) {
      const R = r0 + (r1 - r0) * t + Math.sin(t * Math.PI) * r0 * .025;
      for (let k = 0; k <= cortes; k++) {
        const a = (e + k / cortes) / n * Math.PI * 2, q = R * (1 - .085 * Math.sin(k / cortes * Math.PI));
        P.push(Math.sin(a) * q, t * h, Math.cos(a) * q); U.push((e + k / cortes) / n * 3, t * h * .5);
      }
    }
    for (let j = 0; j < anillos.length - 1; j++) for (let k = 0; k < cortes; k++) {
      const a = base + j * (cortes + 1) + k, b = a + cortes + 1;
      I.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}

// hoja de acanto: lengua que sube pegada a la campana y se vuelve en la punta
function nobleHoja(w, h, vuelo) {
  const P = [], U = [], I = [], pts = [[0, 0, .5], [.45, .02, .5], [.8, .3, .4], [1, 1, .12], [.86, 1.25, .04]];
  for (const [y, z, a] of pts) { P.push(-w * a, y * h, z * vuelo, w * a, y * h, z * vuelo, 0, y * h, z * vuelo + w * .14); U.push(0, y, 1, y, .5, y); }
  for (let j = 0; j < pts.length - 1; j++) {
    const a = j * 3, b = a + 3;
    I.push(a, a + 2, b, a + 2, b + 2, b, a + 2, a + 1, b + 2, a + 1, b + 1, b + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}

/* columna exenta: basa ática, fuste estriado y capitel. o: { y0, h, r, orden: 'jonico' | 'corintio', col, k } */
function nobleColumna(K, x, z, a, o) {
  const M = patMueble(K, x, z, a, o.y0 || 0), r = o.r || .28, H = o.h, col = o.col || MARMOL_A, k = o.k || 'mu_marmol', cor = o.orden === 'corintio';
  const n = gfx.low ? 9 : 16, hb = r * 1.05, hc = cor ? r * 2.5 : r * 1.15;
  M.b(0, 0, 0, r * 2.9, r * .42, r * 2.9, MARMOL_B, k, .02);
  M.torno(0, r * .42, 0, [[r * 1.38, 0], [r * 1.42, r * .1], [r * 1.36, r * .2], [r * 1.14, r * .24], [r * 1.1, r * .36], [r * 1.22, r * .42], [r * 1.26, r * .5], [r * 1.18, r * .58], [r * 1.04, r * .63]], col, k, n);
  M.geo(nobleFuste(r, r * .84, H - hb - hc, gfx.low ? 12 : 16), col, k, 0, hb, 0);
  const yc = H - hc, rt = r * .84;
  M.torno(0, yc, 0, [[rt, 0], [rt * 1.12, r * .05], [rt * 1.1, r * .12], [rt, r * .16]], o.oro || MARMOL_B, o.oro ? 'mu_oro' : k, n);
  if (cor) {
    M.torno(0, yc + r * .16, 0, [[rt, 0], [rt * 1.02, r * 1.1], [rt * 1.2, r * 1.7], [rt * 1.55, r * 2.06], [rt * 1.6, r * 2.1]], col, k, n);
    for (const [y, alto, m, g0] of gfx.low ? [[.16, 1.05, 8, 0]] : [[.16, .95, 8, 0], [.3, 1.55, 8, .5]]) for (let i = 0; i < m; i++) {
      const g = (i + g0) * Math.PI * 2 / m;
      M.geo(nobleHoja(r * .62, r * alto, r * .46), col, k === 'mu_marmol' ? 'mu_marmol_fino' : k, Math.sin(g) * rt * .99, yc + r * y, Math.cos(g) * rt * .99, { ry: g });
    }
    for (let i = 0; i < 4; i++) {
      const g = i * Math.PI / 2 + Math.PI / 4;
      M.aro(Math.sin(g) * r * 1.62, yc + r * 2.02, Math.cos(g) * r * 1.62, r * .2, r * .07, col, k, { ry: g + Math.PI / 2 }, 10);
      M.rombo(Math.sin(g - Math.PI / 4) * r * 1.35, yc + r * 2.2, Math.cos(g - Math.PI / 4) * r * 1.35, r * .15, r * .15, r * .1, ORO_A, 'mu_oro');
    }
    M.b(0, H - r * .24, 0, r * 2.9, r * .24, r * 2.9, col, k, .02);
  } else {
    M.torno(0, yc + r * .16, 0, [[rt, 0], [rt * 1.25, r * .2], [rt * 1.35, r * .38], [rt * 1.1, r * .45]], col, k, n);
    for (const s of [-1, 1]) {
      M.eje(s * r * 1.14, yc + r * .48, 0, r * .36, r * 2.1, col, k, 14, { rx: Math.PI / 2 });
      for (const f of [-1, 1]) { M.aro(s * r * 1.14, yc + r * .48, f * r * 1.07, r * .27, r * .05, col, k, {}, 14); M.aro(s * r * 1.14, yc + r * .48, f * r * 1.07, r * .12, r * .045, ORO_A, 'mu_oro', {}, 10); }
    }
    M.b(0, yc + r * .62, 0, r * 2.3, r * .24, r * 2.1, col, k, .015).b(0, yc + r * .86, 0, r * 2.75, H - yc - r * .86, r * 2.5, col, k, .015);
  }
  return M;
}

/* pilastra pegada a un muro, mirando hacia «a»; (x, z) sobre el paño. o: { h, w, col, capitel } */
function noblePilastra(K, x, z, a, o) {
  const s = Math.sin(a), c = Math.cos(a), M = patMueble(K, x + s * .3, z + c * .3, a), w = o.w || .46, H = o.h, col = o.col || MARMOL_A, k = 'mu_marmol', v = -.3;
  M.c(0, 0, v + .08, w + .18, .34, .16, MARMOL_B, k).c(0, .34, v + .075, w + .12, .76, .15, o.zocalo || '#8d5a50', k);
  M.c(0, 1.1, v + .08, w + .18, .09, .16, MARMOL_B, k).c(0, 1.19, v + .065, w + .1, .08, .13, col, k);
  M.c(0, 1.27, v + .035, w, H - 1.27 - .42, .07, col, k);
  const n = gfx.low ? 3 : 5, hueco = w / (n + .6);
  for (let i = 0; i < n; i++) M.c((i - (n - 1) / 2) * hueco, 1.42, v + .08, hueco * .5, H - 1.42 - .56, .022, col, k + '_fino');
  const y = H - .42;
  M.c(0, y, v + .07, w + .06, .05, .14, ORO_A, 'mu_oro').c(0, y + .05, v + .055, w - .04, .27, .11, col, k);
  if (!gfx.low) for (let i = 0; i < 5; i++) M.geo(nobleHoja(.11, .2 + (i % 2) * .06, .07), col, k + '_fino', (i - 2) * w * .21, y + .05, v + .11);
  for (const e of [-1, 1]) M.rombo(e * w * .46, y + .28, v + .13, .06, .06, .045, col, k + '_fino');
  M.c(0, H - .1, v + .09, w + .14, .1, .18, col, k);
}

/* entablamento corrido a lo largo de un muro: arquitrabe, friso y cornisa con dentículos. Arranca a «y»; alto total .62 */
function nobleEntablamento(K, x, z, a, largo, y, col = MARMOL_A) {
  const s = Math.sin(a), c = Math.cos(a), p = (d, h) => [d, y + h];
  patFilete(K, x, z, a, largo, [p(.02, 0), p(.07, .01), p(.07, .09), p(.09, .1), p(.09, .18), p(.11, .19), p(.06, .2), p(.06, .34), p(.1, .36), p(.12, .4), p(.13, .46), p(.27, .48), p(.27, .54), p(.29, .55), p(.33, .62), p(0, .62)],
    [col, col, col, col, col, ORO_A, col, col, col, col, col, col, col, col, col], 'mu_marmol');
  const paso = gfx.low ? .55 : .3, n = Math.floor(largo / paso), L = K.lote(x + s * .3, z + c * .3, 'mu_marmol_fino');
  const P = (u, h, d) => [x + u * c + d * s, y + h, z - u * s + d * c], uv = [[0, 0], [.1, 0], [.1, .1], [0, .1]];
  for (let i = 0; i < n; i++) {
    const u = (i + .5 - n / 2) * paso, a0 = u - .065, a1 = u + .065;
    L.quad(P(a0, .39, .21), P(a1, .39, .21), P(a1, .48, .21), P(a0, .48, .21), uv, col);
    L.quad(P(a0, .39, .1), P(a1, .39, .1), P(a1, .39, .21), P(a0, .39, .21), uv, col, [.7, .7, .8, .8]);
  }
}

/* arco de paso: enjutas, archivolta, jambas e impostas sobre un hueco rectangular. (x, z) es el centro del hueco en el paño de
   esta sala y «a» la dirección hacia dentro de ella; hondo: grueso del muro que se forra hacia fuera */
function nobleArco(K, x, z, a, w, alto, o = {}) {
  const s = Math.sin(a), c = Math.cos(a), hondo = o.hondo === undefined ? .3 : o.hondo, flecha = o.flecha || Math.min(1.05, w * .27), y0 = alto - flecha, col = o.col || MARMOL_A;
  const sala = K.sala(x + s * .3, z + c * .3).id, L = K.OB.lote(sala, 'mu_marmol'), O = K.OB.lote(sala, 'mu_oro');
  const P = (u, y, d) => [x + u * c + d * s, y, z - u * s + d * c], uv = [[0, 0], [.3, 0], [.3, .3], [0, .3]];
  const n = gfx.low ? 7 : 11, pt = (i, m) => { const t = Math.PI * (1 - i / n); return [Math.cos(t) * (w / 2 + m), y0 + Math.sin(t) * (flecha + m)]; };
  for (let i = 0; i < n; i++) {
    const [u0, a0] = pt(i, 0), [u1, a1] = pt(i + 1, 0);
    L.quad(P(u0, a0, .04), P(u1, a1, .04), P(u1, alto + .02, .04), P(u0, alto + .02, .04), uv, col, [.95, .95, .86, .86]);      // enjuta
    L.quad(P(u0, a0, -hondo), P(u1, a1, -hondo), P(u1, a1, .09), P(u0, a0, .09), uv, col, [.7, .7, .9, .9]);                   // intradós
    for (const [m0, m1, d, tono, lote] of [[0, .07, .09, col, L], [.07, .11, .075, ORO_A, O], [.11, .2, .11, col, L]]) {
      const A = pt(i, m0), B = pt(i + 1, m0), C = pt(i + 1, m1), D = pt(i, m1);
      lote.quad(P(A[0], A[1], d), P(B[0], B[1], d), P(C[0], C[1], d), P(D[0], D[1], d), uv, tono);
      if (m1 > .15) lote.quad(P(D[0], D[1], d), P(C[0], C[1], d), P(C[0], C[1], .03), P(D[0], D[1], .03), uv, tono, [.8, .8, .8, .8]);
    }
  }
  const M = patMueble(K, x + s * .3, z + c * .3, a);
  M.b(0, y0 + flecha - .06, -.19, .26, .42, .16, col, 'mu_marmol', .04).rombo(0, y0 + flecha + .14, -.095, .07, .11, .04, ORO_A, 'mu_oro');
  for (const e of [-1, 1]) {
    const u = e * (w / 2 + .09);
    M.c(u, 0, -.25, .22, y0, .18, col, 'mu_marmol').c(u - e * .11, 0, -.3 - hondo / 2 + .02, .06, y0, hondo, col, 'mu_marmol');
    M.c(u, 0, -.22, .3, .32, .2, MARMOL_B, 'mu_marmol').b(u, y0 - .14, -.22, .34, .14, .22, MARMOL_B, 'mu_marmol', .03).b(u - e * .02, y0, -.245, .28, .05, .19, ORO_A, 'mu_oro', .01);
    M.c(u, .5, -.155, .09, y0 - .85, .02, MARMOL_B, 'mu_marmol');
  }
}

export { MARMOL_A, MARMOL_B, ORO_A, nobleArco, nobleColumna, nobleEntablamento, noblePilastra };
