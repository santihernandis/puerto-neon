/* La obra de museo que sostiene El jardín de las delicias: peana baja de piedra y nogal con su rótulo,
   y delante una barandilla de latón. */
import { gfx } from '../../motor/gfx.js';
import { patMoldura, patMueble } from '../banco/patio_piezas.js';

// c: la ficha del tríptico; wc: ancho del panel central
function mbPeana(K, c, wc) {
  const M = patMueble(K, c.x, c.z, c.a), w = wc + .5, alto = c.y - c.h / 2 - .09, P = 'mb_piedra', N = 'mb_madera';
  // grada de piedra oscura, dos pies abalaustrados y la mesa que recibe las tablas
  M.b(0, 0, 0, w + .5, .07, .86, '#55504a', P, .02).b(0, .07, 0, w + .3, .05, .68, '#6a635b', P, .015);
  for (const s of [-1, 1]) M.b(s * (wc / 2 - .18), .12, 0, .42, .12, .46, '#8d847a', P, .02).torno(s * (wc / 2 - .18), .24, 0, [[0, 0], [.17, 0], [.18, .05], [.09, .11], [.075, .2], [.14, .42], [.155, .52], [.08, .66], [.1, .72], [.17, .76], [0, .76]].map(p => [p[0], p[1] * (alto - .42) / .76]), '#b4aa9c', P, 14).b(s * (wc / 2 - .18), alto - .18, 0, .46, .06, .4, '#8d847a', P, .012);
  M.b(0, alto - .12, 0, w, .05, .46, '#4a2d1c', N, .012).b(0, alto - .07, 0, w + .08, .07, .52, '#5a3822', N, .015).b(0, .58, -.02, wc - .5, .2, .07, '#4a2d1c', N, .01);
  patMoldura(M.lote('mu_oro'), (p, q, r) => { const [X, Z] = M.mundo(p, .02 + r); return [X, .68 + q, Z]; }, .9, .16, [[0, 0], [.008, .014], [.018, .004]], '#caa24a');
  M.c(0, .605, .014, .86, .13, .004, '#1c1611', 'liso'); for (let i = 0; i < 3; i++) M.c(0, .635 + i * .033, .018, .5 - i * .12, .008, .002, '#c9a85a', 'mu_oro');
  // gradilla bajo las tablas y calzos de fieltro
  M.b(0, alto, .02, wc + .24, .018, .2, '#c9a85a', 'mu_oro', .004);
  for (let i = -2; i <= 2; i++) M.c(i * wc * .22, alto + .016, .03, .09, .022, .1, '#7c2230', 'liso');
  M.solido(w + .2, .6, c.y - c.h / 2);
  // barandilla baja a 1,2 m
  const v = 1.22, ancho = c.w * .78, n = 5;
  for (let i = 0; i < n; i++) {
    const u = -ancho / 2 + ancho * i / (n - 1);
    M.torno(u, 0, v, [[0, 0], [.09, 0], [.095, .02], [.045, .05], [.026, .09], [.022, .72], [.036, .75], [.02, .8], [.03, .86], [0, .86]], '#c9a24a', 'mu_oro', gfx.low ? 7 : 10);
  }
  M.eje(0, .88, v, .034, ancho + .16, '#5a3822', N, 10, { rz: Math.PI / 2 }).eje(0, .3, v, .012, ancho, '#c9a24a', 'mu_oro', 6, { rz: Math.PI / 2 });
  for (const s of [-1, 1]) M.bola(s * (ancho / 2 + .09), .88, v, .045, .045, .045, '#e0bd62', 'mu_oro', 10);
  M.solido(ancho + .2, .14, .9, 0, v);
}

export { mbPeana };
